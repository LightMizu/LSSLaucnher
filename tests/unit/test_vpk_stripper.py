import hashlib
import struct
import unittest
import zlib
from pathlib import Path
from tempfile import TemporaryDirectory

from tests._helpers import ensure_optional_stubs

ensure_optional_stubs()

from utils.vpk_stripper import (
    VPK_DIR_ARCHIVE_INDEX,
    VPK_ENTRY_TERMINATOR,
    VPK_SIGNATURE,
    parse_vpk_directory,
    sync_base_pack_overrides,
)


def _write_test_vpk(dest: Path, files: dict[str, bytes]) -> None:
    """Build a minimal valid VPK v2 archive containing the given path->bytes map."""
    grouped: dict[str, dict[str, list[tuple[str, bytes]]]] = {}
    for rel, content in files.items():
        if "/" in rel:
            directory, filename = rel.rsplit("/", 1)
        else:
            directory, filename = " ", rel
        if "." in filename:
            name, ext = filename.rsplit(".", 1)
        else:
            name, ext = filename, " "
        grouped.setdefault(ext, {}).setdefault(directory, []).append((name, content))

    tree = bytearray()
    payload = bytearray()
    for ext in sorted(grouped.keys()):
        tree.extend(ext.encode("utf-8") + b"\x00")
        for directory in sorted(grouped[ext].keys()):
            tree.extend(directory.encode("utf-8") + b"\x00")
            for name, content in sorted(grouped[ext][directory], key=lambda x: x[0]):
                crc = zlib.crc32(content) & 0xFFFFFFFF
                offset = len(payload)
                payload.extend(content)
                tree.extend(name.encode("utf-8") + b"\x00")
                tree.extend(
                    struct.pack(
                        "<IHHIIH",
                        crc,
                        0,
                        VPK_DIR_ARCHIVE_INDEX,
                        offset,
                        len(content),
                        VPK_ENTRY_TERMINATOR,
                    )
                )
            tree.append(0)
        tree.append(0)
    tree.append(0)

    tree_bytes = bytes(tree)
    payload_bytes = bytes(payload)
    header = struct.pack(
        "<IIIIIII",
        VPK_SIGNATURE,
        2,
        len(tree_bytes),
        len(payload_bytes),
        0,
        48,
        0,
    )
    tree_md5 = hashlib.md5(tree_bytes, usedforsecurity=False).digest()
    arch_md5 = hashlib.md5(b"", usedforsecurity=False).digest()
    whole = hashlib.md5(usedforsecurity=False)
    whole.update(header)
    whole.update(tree_bytes)
    whole.update(payload_bytes)
    whole.update(tree_md5)
    whole.update(arch_md5)
    dest.write_bytes(header + tree_bytes + payload_bytes + tree_md5 + arch_md5 + whole.digest())


def _read_vpk_map(vpk_path: Path) -> dict[str, bytes]:
    parsed = parse_vpk_directory(vpk_path)
    assert parsed is not None
    raw = vpk_path.read_bytes()
    data_start = parsed.header_size + parsed.tree_size
    out: dict[str, bytes] = {}
    for e in parsed.entries:
        chunk = e.preload
        if e.archive_index == VPK_DIR_ARCHIVE_INDEX and e.length > 0:
            chunk += raw[data_start + e.offset : data_start + e.offset + e.length]
        out[e.full_path] = chunk
    return out


class VPKStripperTests(unittest.TestCase):
    def _base_files(self) -> dict[str, bytes]:
        return {
            "models/heroes/pudge/pudge_hook.vmdl_c": b"hero-model-data",
            "panorama/images/spellicons/pudge_meat_hook_png.vtex_c": b"spell-icon",
            "panorama/images/hud/reborn/ability_bg_psd.vtex_c": b"base-hud-tex",
            "panorama/styles/hud/hud_reborn.vcss_c": b"base-hud-css",
            "panorama/styles/dota_hud_roshan_timer.vcss_c": b"base-roshan-css",
            "panorama/layout/dashboard_background_manager.vxml_c": b"base-bg-mgr",
            "panorama/layout/dashboard_background_manager.vxml_c_": b"base-bg-mgr-dup",
            "kisilev_ind/panorama/background/background_kisilev_ind_webm.webm": b"base-bg-video",
            "panorama/images/loadingscreens/custom/loadingscreen_png.vtex_c": b"base-load",
        }

    def test_strip_hud_and_background_then_restore(self):
        with TemporaryDirectory() as td:
            vpk_dir = Path(td)
            pak01 = vpk_dir / "pak01_dir.vpk"
            _write_test_vpk(pak01, self._base_files())

            # 1. Install HUD overlay -> strips only HUD from pak01
            pak10 = vpk_dir / "pak10_dir.vpk"
            _write_test_vpk(
                pak10,
                {
                    "panorama/images/hud/reborn/ability_bg_psd.vtex_c": b"new-hud-tex",
                    "panorama/styles/hud/hud_reborn.vcss_c": b"new-hud-css",
                },
            )
            res1 = sync_base_pack_overrides(vpk_dir)
            self.assertTrue(res1["modified"])
            self.assertEqual(res1["stripped_hud"], 3)
            self.assertEqual(res1["stripped_bg"], 0)

            after_hud = _read_vpk_map(pak01)
            self.assertIn("models/heroes/pudge/pudge_hook.vmdl_c", after_hud)
            self.assertIn("panorama/images/spellicons/pudge_meat_hook_png.vtex_c", after_hud)
            self.assertIn("panorama/layout/dashboard_background_manager.vxml_c", after_hud)
            self.assertNotIn("panorama/images/hud/reborn/ability_bg_psd.vtex_c", after_hud)
            self.assertNotIn("panorama/styles/hud/hud_reborn.vcss_c", after_hud)

            # 2. Install background overlay -> strips background too
            pak02 = vpk_dir / "pak02_dir.vpk"
            _write_test_vpk(
                pak02,
                {
                    "panorama/layout/dashboard.vxml_c": b"custom-dash",
                    "panorama/videos/gridstudio_background.webm": b"custom-video",
                },
            )
            res2 = sync_base_pack_overrides(vpk_dir)
            self.assertTrue(res2["modified"])
            self.assertEqual(res2["stripped_bg"], 4)
            self.assertEqual(res2["stripped_hud"], 0)

            after_both = _read_vpk_map(pak01)
            self.assertEqual(
                set(after_both.keys()),
                {
                    "models/heroes/pudge/pudge_hook.vmdl_c",
                    "panorama/images/spellicons/pudge_meat_hook_png.vtex_c",
                },
            )

            # 3. Remove background overlay -> restores base background, keeps HUD stripped
            pak02.unlink()
            res3 = sync_base_pack_overrides(vpk_dir)
            self.assertTrue(res3["modified"])
            self.assertEqual(res3["restored_bg"], 4)
            self.assertEqual(res3["restored_hud"], 0)
            after_restore_bg = _read_vpk_map(pak01)
            self.assertEqual(
                after_restore_bg["kisilev_ind/panorama/background/background_kisilev_ind_webm.webm"],
                b"base-bg-video",
            )
            self.assertNotIn("panorama/styles/hud/hud_reborn.vcss_c", after_restore_bg)

            # 4. Remove HUD overlay -> restores original pak01 completely
            pak10.unlink()
            res4 = sync_base_pack_overrides(vpk_dir)
            self.assertTrue(res4["modified"])
            self.assertEqual(res4["restored_hud"], 3)
            self.assertEqual(_read_vpk_map(pak01), self._base_files())


if __name__ == "__main__":
    unittest.main()
