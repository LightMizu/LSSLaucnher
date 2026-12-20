"""Strip and restore background/HUD entries in the base Dota 2 VPK (pak01_dir.vpk).

In Source 2 (Dota 2), pak01_dir.vpk takes precedence over higher-numbered VPKs
(pak02..pak99) when identical paths exist or when dashboard/HUD layouts conflict.
When the user installs a custom background and/or HUD, we strip the conflicting
background/HUD files from pak01_dir.vpk while backing up only the removed
entries into a small sidecar zip so they can be restored automatically if the
user later removes their custom background/HUD.
"""

from __future__ import annotations

import base64
import hashlib
import json
import os
import struct
import zipfile
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from loguru import logger

VPK_SIGNATURE = 0x55AA1234
VPK_DIR_ARCHIVE_INDEX = 0x7FFF
VPK_ENTRY_TERMINATOR = 0xFFFF
BACKUP_FILENAME = ".pak01_stripped_backup.zip"
CHUNK_SIZE = 1024 * 1024  # 1 MiB streaming buffer


@dataclass
class VPKEntryMeta:
    ext: str
    directory: str  # raw VPK dir string (" " for root)
    name: str
    crc: int
    archive_index: int
    offset: int
    length: int
    preload: bytes

    @property
    def full_path(self) -> str:
        prefix = "" if self.directory in ("", " ") else f"{self.directory}/"
        if self.ext in ("", " "):
            return f"{prefix}{self.name}"
        return f"{prefix}{self.name}.{self.ext}"


@dataclass
class ParsedVPK:
    version: int
    header_size: int
    tree_size: int
    entries: List[VPKEntryMeta]


def _normalize_path(path: str) -> str:
    return path.replace("\\", "/").lstrip("/").lower().rstrip("_")


def is_background_path(path: str) -> bool:
    """Return True if a VPK entry path belongs to a menu/dashboard/loading background."""
    clean = _normalize_path(path)
    if clean.startswith(
        (
            "panorama/layout/dashboard_background_",
            "panorama/layout/loading_screen_",
            "panorama/layout/gridstudio_background",
            "panorama/styles/d2c_dash_",
            "panorama/styles/dashboard_background_",
            "panorama/styles/gridstudio_background",
            "panorama/styles/gridstudio_hero_background",
            "panorama/images/loadingscreens/",
            "maps/backgrounds/",
            "dota2changer/user_dashboard_",
            "dota2changer/user_loading_screen_",
        )
    ):
        return True
    if clean in {
        "panorama/layout/dashboard.vxml_c",
        "panorama/layout/dashboard_page_home.vxml_c",
        "panorama/layout/dashboard_page_hero_new_v2.vxml_c",
        "panorama/layout/dashboard_page_heroes.vxml_c",
        "panorama/layout/dashboard_page_showcase.vxml_c",
        "panorama/styles/hero_loadout_background_images.vcss_c",
    }:
        return True
    if "/panorama/background/" in clean or clean.startswith("panorama/background/"):
        return True
    if (
        clean.startswith(("panorama/layout/events/", "panorama/styles/events/"))
        and "background" in clean
    ):
        return True
    if clean.startswith("panorama/videos/") and "background" in clean:
        return True
    return False


def is_hud_path(path: str) -> bool:
    """Return True if a VPK entry path belongs to an in-game HUD skin/layout."""
    clean = _normalize_path(path)
    if clean.startswith(
        (
            "panorama/images/hud/",
            "panorama/styles/hud/",
            "panorama/layout/hud/",
            "panorama/styles/dota_hud_",
            "dota2changer/user_huds_",
        )
    ):
        return True
    if clean in {
        "panorama/styles/ui_stat_branch.vcss_c",
        "panorama/styles/dota_ui_shop_item.vcss_c",
        "panorama/styles/tooltips/tooltip_aghs_status.vcss_c",
        "panorama/styles/custom_ui.vcss_c",
    }:
        return True
    return False


def parse_vpk_directory(vpk_path: Path) -> Optional[ParsedVPK]:
    """Parse only the header and directory tree of a VPK v1/v2 file."""
    if not vpk_path.is_file():
        return None
    try:
        with open(vpk_path, "rb") as f:
            base_hdr = f.read(12)
            if len(base_hdr) < 12:
                return None
            sig, ver, tree_size = struct.unpack_from("<III", base_hdr, 0)
            if sig != VPK_SIGNATURE or ver not in (1, 2):
                return None
            header_size = 12
            if ver == 2:
                ext_hdr = f.read(16)
                if len(ext_hdr) < 16:
                    return None
                header_size = 28
            tree = f.read(tree_size)
            if len(tree) < tree_size:
                return None
    except OSError:
        return None

    entries: List[VPKEntryMeta] = []
    pos = 0
    tree_len = len(tree)

    def read_z() -> str:
        nonlocal pos
        end = tree.index(0, pos)
        val = tree[pos:end].decode("utf-8", errors="surrogateescape")
        pos = end + 1
        return val

    try:
        while pos < tree_len:
            ext = read_z()
            if not ext:
                break
            while True:
                directory = read_z()
                if not directory:
                    break
                while True:
                    name = read_z()
                    if not name:
                        break
                    crc, preload_bytes, arch_idx, offset, length, term = (
                        struct.unpack_from("<IHHIIH", tree, pos)
                    )
                    pos += 18
                    if term != VPK_ENTRY_TERMINATOR:
                        return None
                    preload = tree[pos : pos + preload_bytes]
                    pos += preload_bytes
                    entries.append(
                        VPKEntryMeta(
                            ext=ext,
                            directory=directory,
                            name=name,
                            crc=crc,
                            archive_index=arch_idx,
                            offset=offset,
                            length=length,
                            preload=preload,
                        )
                    )
    except (ValueError, struct.error):
        return None

    return ParsedVPK(
        version=ver,
        header_size=header_size,
        tree_size=tree_size,
        entries=entries,
    )


def detect_vpk_features(vpk_path: Path) -> Tuple[bool, bool]:
    """Inspect an overlay VPK and return (has_background, has_hud)."""
    parsed = parse_vpk_directory(vpk_path)
    if parsed is None:
        return False, False

    has_bg = False
    has_hud = False
    hud_image_count = 0

    for entry in parsed.entries:
        p = entry.full_path
        clean = _normalize_path(p)
        if not has_bg and is_background_path(p):
            has_bg = True
        if not has_hud:
            if clean.startswith(
                (
                    "panorama/styles/hud/",
                    "panorama/layout/hud/",
                    "panorama/styles/dota_hud_",
                    "panorama/images/hud/reborn/",
                    "panorama/images/hud/facets/",
                    "dota2changer/user_huds_",
                )
            ) or clean in {
                "panorama/styles/custom_ui.vcss_c",
                "panorama/styles/ui_stat_branch.vcss_c",
                "panorama/styles/dota_ui_shop_item.vcss_c",
            }:
                has_hud = True
            elif clean.startswith("panorama/images/hud/") and "voiceicon" not in clean:
                hud_image_count += 1
                if hud_image_count >= 3:
                    has_hud = True
        if has_bg and has_hud:
            break

    return has_bg, has_hud


def _build_tree_bytes(
    entries: List[Tuple[VPKEntryMeta, int]]
) -> bytes:
    """Serialize VPK directory tree from list of (entry_meta, new_offset)."""
    grouped: Dict[str, Dict[str, List[Tuple[VPKEntryMeta, int]]]] = {}
    for meta, new_offset in entries:
        grouped.setdefault(meta.ext, {}).setdefault(meta.directory, []).append(
            (meta, new_offset)
        )

    buf = bytearray()
    for ext in sorted(grouped.keys()):
        buf.extend(ext.encode("utf-8", errors="surrogateescape"))
        buf.append(0)
        dirs = grouped[ext]
        for directory in sorted(dirs.keys()):
            buf.extend(directory.encode("utf-8", errors="surrogateescape"))
            buf.append(0)
            for meta, new_offset in sorted(dirs[directory], key=lambda x: x[0].name):
                buf.extend(meta.name.encode("utf-8", errors="surrogateescape"))
                buf.append(0)
                buf.extend(
                    struct.pack(
                        "<IHHIIH",
                        meta.crc,
                        len(meta.preload),
                        meta.archive_index,
                        new_offset,
                        meta.length,
                        VPK_ENTRY_TERMINATOR,
                    )
                )
                if meta.preload:
                    buf.extend(meta.preload)
            buf.append(0)
        buf.append(0)
    buf.append(0)
    return bytes(buf)


def _rewrite_vpk(
    vpk_path: Path,
    parsed: ParsedVPK,
    kept_entries: List[VPKEntryMeta],
    restored_entries: List[Tuple[VPKEntryMeta, Optional[bytes]]],
) -> None:
    """Stream-rewrite pak01_dir.vpk keeping kept_entries + restored_entries."""
    src_data_start = parsed.header_size + parsed.tree_size

    # Assign new sequential offsets for embedded (0x7FFF) entries; keep external
    # multi-chunk offsets untouched.
    ordered_plan: List[Tuple[VPKEntryMeta, int, str, Optional[bytes]]] = []
    # source_kind: "vpk" (read from src vpk) | "bytes" (inline restored bytes) | "ext" (external chunk)
    next_offset = 0
    for meta in kept_entries:
        if meta.archive_index == VPK_DIR_ARCHIVE_INDEX:
            ordered_plan.append((meta, next_offset, "vpk", None))
            next_offset += meta.length
        else:
            ordered_plan.append((meta, meta.offset, "ext", None))

    for meta, payload in restored_entries:
        if meta.archive_index == VPK_DIR_ARCHIVE_INDEX:
            ordered_plan.append((meta, next_offset, "bytes", payload or b""))
            next_offset += meta.length
        else:
            ordered_plan.append((meta, meta.offset, "ext", None))

    tree_bytes = _build_tree_bytes([(m, off) for m, off, _, _ in ordered_plan])
    total_file_data = next_offset

    if parsed.version == 1:
        header = struct.pack("<III", VPK_SIGNATURE, 1, len(tree_bytes))
    else:
        header = struct.pack(
            "<IIIIIII",
            VPK_SIGNATURE,
            2,
            len(tree_bytes),
            total_file_data,
            0,  # ArchiveMD5SectionSize
            48,  # OtherMD5SectionSize (tree_md5 + arch_md5 + whole_md5)
            0,  # SignatureSectionSize
        )

    tmp_path = vpk_path.with_name(f".{vpk_path.name}.strip.tmp")
    whole_hash = hashlib.md5(usedforsecurity=False)

    try:
        with open(vpk_path, "rb") as src_f, open(tmp_path, "wb") as dst_f:
            dst_f.write(header)
            whole_hash.update(header)

            dst_f.write(tree_bytes)
            whole_hash.update(tree_bytes)

            for meta, _new_off, kind, inline_bytes in ordered_plan:
                if kind == "ext" or meta.length == 0:
                    continue
                if kind == "bytes":
                    data_bytes = inline_bytes or b""
                    dst_f.write(data_bytes)
                    whole_hash.update(data_bytes)
                else:
                    src_f.seek(src_data_start + meta.offset)
                    remaining = meta.length
                    while remaining > 0:
                        chunk = src_f.read(min(CHUNK_SIZE, remaining))
                        if not chunk:
                            raise IOError(
                                f"Unexpected EOF while copying {meta.full_path} from {vpk_path}"
                            )
                        dst_f.write(chunk)
                        whole_hash.update(chunk)
                        remaining -= len(chunk)

            if parsed.version == 2:
                tree_md5 = hashlib.md5(tree_bytes, usedforsecurity=False).digest()
                empty_arch_md5 = hashlib.md5(b"", usedforsecurity=False).digest()
                whole_hash.update(tree_md5)
                whole_hash.update(empty_arch_md5)
                whole_md5 = whole_hash.digest()
                dst_f.write(tree_md5)
                dst_f.write(empty_arch_md5)
                dst_f.write(whole_md5)

        os.replace(tmp_path, vpk_path)
    except Exception:
        try:
            tmp_path.unlink(missing_ok=True)
        except OSError:
            pass
        raise


def _load_backup(backup_path: Path) -> Tuple[List[dict], Dict[str, bytes]]:
    if not backup_path.is_file():
        return [], {}
    try:
        with zipfile.ZipFile(backup_path, "r") as zf:
            manifest = json.loads(zf.read("manifest.json").decode("utf-8"))
            blobs: Dict[str, bytes] = {}
            for item in manifest:
                member = item.get("zip_member")
                if member and member in zf.namelist():
                    blobs[member] = zf.read(member)
            return manifest, blobs
    except Exception as e:
        logger.warning(f"Failed to read pak01 backup {backup_path}: {e}")
        return [], {}


def _save_backup(
    backup_path: Path, manifest: List[dict], blobs: Dict[str, bytes]
) -> None:
    if not manifest:
        backup_path.unlink(missing_ok=True)
        return
    tmp_path = backup_path.with_name(f".{backup_path.name}.tmp")
    try:
        with zipfile.ZipFile(tmp_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr(
                "manifest.json",
                json.dumps(manifest, ensure_ascii=False).encode("utf-8"),
            )
            for item in manifest:
                member = item.get("zip_member")
                if member and member in blobs:
                    zf.writestr(member, blobs[member])
        os.replace(tmp_path, backup_path)
    except Exception:
        try:
            tmp_path.unlink(missing_ok=True)
        except OSError:
            pass
        raise


def clear_base_pack_backup(vpk_folder: Path) -> None:
    """Remove any sidecar backup when a new base pack is installed or uninstalled."""
    try:
        (vpk_folder / BACKUP_FILENAME).unlink(missing_ok=True)
    except OSError:
        pass


def sync_base_pack_overrides(
    vpk_folder: Path,
    force_strip_background: bool = False,
    force_strip_hud: bool = False,
) -> Dict[str, int | bool]:
    """Ensure pak01_dir.vpk has background/HUD stripped whenever overlay VPKs install them,
    and automatically restore backed-up entries when those overlays are removed.
    """
    base_vpk = vpk_folder / "pak01_dir.vpk"
    if not base_vpk.is_file():
        return {
            "modified": False,
            "stripped_bg": 0,
            "stripped_hud": 0,
            "restored_bg": 0,
            "restored_hud": 0,
        }

    want_strip_bg = force_strip_background
    want_strip_hud = force_strip_hud

    for overlay in sorted(vpk_folder.glob("pak*_dir.vpk")):
        if overlay.name.lower() == "pak01_dir.vpk":
            continue
        has_bg, has_hud = detect_vpk_features(overlay)
        if has_bg:
            want_strip_bg = True
        if has_hud:
            want_strip_hud = True

    parsed = parse_vpk_directory(base_vpk)
    if parsed is None:
        logger.debug(f"Skipping pak01 override sync: {base_vpk} is not a valid VPK")
        return {
            "modified": False,
            "stripped_bg": 0,
            "stripped_hud": 0,
            "restored_bg": 0,
            "restored_hud": 0,
        }

    backup_path = vpk_folder / BACKUP_FILENAME
    backup_manifest, backup_blobs = _load_backup(backup_path)

    # Determine which entries currently inside pak01_dir.vpk must be stripped.
    kept_entries: List[VPKEntryMeta] = []
    to_strip: List[Tuple[str, VPKEntryMeta]] = []  # (category, meta)
    existing_keys = set()

    for meta in parsed.entries:
        path = meta.full_path
        if want_strip_bg and is_background_path(path):
            to_strip.append(("background", meta))
        elif want_strip_hud and is_hud_path(path):
            to_strip.append(("hud", meta))
        else:
            kept_entries.append(meta)
            existing_keys.add((meta.ext, meta.directory, meta.name))

    # Determine which backed-up entries should be restored.
    remaining_manifest: List[dict] = []
    remaining_blobs: Dict[str, bytes] = {}
    restored_entries: List[Tuple[VPKEntryMeta, Optional[bytes]]] = []
    restored_bg = 0
    restored_hud = 0

    for item in backup_manifest:
        cat = item.get("category")
        should_restore = (cat == "background" and not want_strip_bg) or (
            cat == "hud" and not want_strip_hud
        )
        member = item.get("zip_member")
        if should_restore:
            key = (item["ext"], item["directory"], item["name"])
            if key not in existing_keys:
                meta = VPKEntryMeta(
                    ext=item["ext"],
                    directory=item["directory"],
                    name=item["name"],
                    crc=int(item["crc"]),
                    archive_index=int(item["archive_index"]),
                    offset=int(item["offset"]),
                    length=int(item["length"]),
                    preload=base64.b64decode(item.get("preload_b64") or ""),
                )
                payload = backup_blobs.get(member) if member else None
                restored_entries.append((meta, payload))
                existing_keys.add(key)
                if cat == "background":
                    restored_bg += 1
                elif cat == "hud":
                    restored_hud += 1
        else:
            remaining_manifest.append(item)
            if member and member in backup_blobs:
                remaining_blobs[member] = backup_blobs[member]

    if not to_strip and not restored_entries:
        return {
            "modified": False,
            "stripped_bg": 0,
            "stripped_hud": 0,
            "restored_bg": 0,
            "restored_hud": 0,
        }

    # Read payload bytes for newly stripped embedded entries before rewriting pak01_dir.vpk.
    stripped_bg = 0
    stripped_hud = 0
    src_data_start = parsed.header_size + parsed.tree_size
    next_blob_idx = len(remaining_manifest)

    if to_strip:
        with open(base_vpk, "rb") as src_f:
            for cat, meta in to_strip:
                zip_member: Optional[str] = None
                if meta.archive_index == VPK_DIR_ARCHIVE_INDEX and meta.length > 0:
                    src_f.seek(src_data_start + meta.offset)
                    payload = src_f.read(meta.length)
                    zip_member = f"data/{next_blob_idx}.bin"
                    remaining_blobs[zip_member] = payload
                    next_blob_idx += 1
                remaining_manifest.append(
                    {
                        "category": cat,
                        "ext": meta.ext,
                        "directory": meta.directory,
                        "name": meta.name,
                        "crc": meta.crc,
                        "archive_index": meta.archive_index,
                        "offset": meta.offset,
                        "length": meta.length,
                        "preload_b64": base64.b64encode(meta.preload).decode("ascii"),
                        "zip_member": zip_member,
                    }
                )
                if cat == "background":
                    stripped_bg += 1
                else:
                    stripped_hud += 1

    # Persist backup first so crash during VPK rewrite never loses original files.
    _save_backup(backup_path, remaining_manifest, remaining_blobs)
    _rewrite_vpk(base_vpk, parsed, kept_entries, restored_entries)

    logger.info(
        f"Synced pak01_dir.vpk overrides: stripped(bg={stripped_bg}, hud={stripped_hud}), "
        f"restored(bg={restored_bg}, hud={restored_hud})"
    )
    return {
        "modified": True,
        "stripped_bg": stripped_bg,
        "stripped_hud": stripped_hud,
        "restored_bg": restored_bg,
        "restored_hud": restored_hud,
    }
