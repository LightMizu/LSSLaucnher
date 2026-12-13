import hashlib
import struct
import sys
import types
import zlib
from pathlib import Path
from typing import Dict, Tuple

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))


def ensure_optional_stubs() -> None:
    """Install lightweight stubs only if third-party runtime packages are absent."""
    if "loguru" not in sys.modules:
        try:
            import loguru  # noqa: F401
        except ImportError:
            loguru_module = types.ModuleType("loguru")

            class _Logger:
                def info(self, *args, **kwargs):
                    pass

                def warning(self, *args, **kwargs):
                    pass

                def error(self, *args, **kwargs):
                    pass

                def success(self, *args, **kwargs):
                    pass

                def debug(self, *args, **kwargs):
                    pass

            loguru_module.logger = _Logger()
            sys.modules["loguru"] = loguru_module

    if "requests" not in sys.modules:
        try:
            import requests  # noqa: F401
        except ImportError:
            requests_module = types.ModuleType("requests")

            class _RequestException(Exception):
                pass

            requests_module.RequestException = _RequestException
            requests_module.exceptions = types.SimpleNamespace(
                RequestException=_RequestException
            )
            requests_module.get = lambda *args, **kwargs: None
            requests_module.post = lambda *args, **kwargs: None
            sys.modules["requests"] = requests_module

    if "psutil" not in sys.modules:
        try:
            import psutil  # noqa: F401
        except ImportError:
            psutil_module = types.ModuleType("psutil")
            psutil_module.process_iter = lambda *args, **kwargs: []
            sys.modules["psutil"] = psutil_module

    if "aiohttp" not in sys.modules:
        try:
            import aiohttp  # noqa: F401
        except ImportError:
            aiohttp_module = types.ModuleType("aiohttp")

            class _ClientPayloadError(Exception):
                pass

            class _ClientTimeout:
                def __init__(self, *args, **kwargs):
                    pass

            class _ClientSession:
                def __init__(self, *args, **kwargs):
                    pass

            aiohttp_module.ClientPayloadError = _ClientPayloadError
            aiohttp_module.ClientTimeout = _ClientTimeout
            aiohttp_module.ClientSession = _ClientSession
            sys.modules["aiohttp"] = aiohttp_module

    if "webview" not in sys.modules:
        try:
            import webview  # noqa: F401
        except ImportError:
            webview_module = types.ModuleType("webview")
            webview_module.windows = []
            webview_module.FileDialog = types.SimpleNamespace(FOLDER="folder")
            sys.modules["webview"] = webview_module

    if "playsound3" not in sys.modules:
        try:
            import playsound3  # noqa: F401
        except ImportError:
            playsound_module = types.ModuleType("playsound3")
            playsound_module.playsound = lambda *args, **kwargs: None
            sys.modules["playsound3"] = playsound_module


def _split_vpk_path(full_path: str) -> Tuple[str, str, str]:
    cleaned = full_path.replace("\\", "/").lstrip("/")
    if "/" in cleaned:
        directory, base = cleaned.rsplit("/", 1)
    else:
        directory, base = " ", cleaned
    if "." in base:
        name, ext = base.rsplit(".", 1)
        ext = ext or " "
    else:
        name, ext = base, " "
    return ext, directory, name


def build_vpk_v2(out_path: Path, files: Dict[str, bytes]) -> Path:
    """Create a valid single-file Valve VPK v2 archive (archive_index=0x7fff)."""
    grouped: Dict[str, Dict[str, Dict[str, bytes]]] = {}
    for full_path, data in files.items():
        ext, directory, name = _split_vpk_path(full_path)
        grouped.setdefault(ext, {}).setdefault(directory, {})[name] = data

    tree = bytearray()
    payload = bytearray()
    offset = 0

    for ext in sorted(grouped):
        tree.extend(ext.encode("utf-8") + b"\x00")
        for directory in sorted(grouped[ext]):
            tree.extend(directory.encode("utf-8") + b"\x00")
            for name in sorted(grouped[ext][directory]):
                data = grouped[ext][directory][name]
                crc = zlib.crc32(data) & 0xFFFFFFFF
                tree.extend(name.encode("utf-8") + b"\x00")
                tree.extend(
                    struct.pack("<IHHIIH", crc, 0, 0x7FFF, offset, len(data), 0xFFFF)
                )
                payload.extend(data)
                offset += len(data)
            tree.append(0)
        tree.append(0)
    tree.append(0)

    header = struct.pack(
        "<7I",
        0x55AA1234,
        2,
        len(tree),
        len(payload),
        0,
        48,
        0,
    )
    tree_md5 = hashlib.md5(tree).digest()
    ext_md5 = hashlib.md5(b"").digest()
    whole_md5 = hashlib.md5(header + tree + payload + tree_md5 + ext_md5).digest()

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(header + tree + payload + tree_md5 + ext_md5 + whole_md5)
    return out_path


def build_multichunk_vpk_v2(dir_vpk_path: Path, files: Dict[str, bytes]) -> Path:
    """Create a multi-chunk VPK v2 (_dir.vpk + _000.vpk) like vanilla Dota 2."""
    chunk_path = Path(str(dir_vpk_path).replace("_dir.vpk", "_000.vpk"))
    grouped: Dict[str, Dict[str, Dict[str, bytes]]] = {}
    for full_path, data in files.items():
        ext, directory, name = _split_vpk_path(full_path)
        grouped.setdefault(ext, {}).setdefault(directory, {})[name] = data

    tree = bytearray()
    chunk_payload = bytearray()
    offset = 0

    for ext in sorted(grouped):
        tree.extend(ext.encode("utf-8") + b"\x00")
        for directory in sorted(grouped[ext]):
            tree.extend(directory.encode("utf-8") + b"\x00")
            for name in sorted(grouped[ext][directory]):
                data = grouped[ext][directory][name]
                crc = zlib.crc32(data) & 0xFFFFFFFF
                tree.extend(name.encode("utf-8") + b"\x00")
                tree.extend(
                    struct.pack("<IHHIIH", crc, 0, 0, offset, len(data), 0xFFFF)
                )
                chunk_payload.extend(data)
                offset += len(data)
            tree.append(0)
        tree.append(0)
    tree.append(0)

    header = struct.pack("<7I", 0x55AA1234, 2, len(tree), 0, 0, 48, 0)
    tree_md5 = hashlib.md5(tree).digest()
    ext_md5 = hashlib.md5(b"").digest()
    whole_md5 = hashlib.md5(header + tree + tree_md5 + ext_md5).digest()

    dir_vpk_path.parent.mkdir(parents=True, exist_ok=True)
    chunk_path.write_bytes(chunk_payload)
    dir_vpk_path.write_bytes(header + tree + tree_md5 + ext_md5 + whole_md5)
    return dir_vpk_path


def read_and_verify_vpk_v2(vpk_path: Path) -> Dict[str, bytes]:
    """Read all files from a single-file VPK v2 and verify header + all 3 MD5 checksums + entry CRC32s."""
    raw = vpk_path.read_bytes()
    if len(raw) < 28:
        raise AssertionError("VPK too short")

    sig, ver, tree_len, fdata_sz, ext_md5_sz, oth_md5_sz, sig_sz = struct.unpack(
        "<7I", raw[:28]
    )
    if sig != 0x55AA1234 or ver != 2:
        raise AssertionError(f"Unexpected VPK header: sig={hex(sig)} ver={ver}")

    expected_len = 28 + tree_len + fdata_sz + ext_md5_sz + oth_md5_sz + sig_sz
    if len(raw) != expected_len:
        raise AssertionError(f"VPK size mismatch: {len(raw)} != {expected_len}")

    hdr = raw[:28]
    tree = raw[28 : 28 + tree_len]
    fdata = raw[28 + tree_len : 28 + tree_len + fdata_sz]
    ext_md5 = raw[28 + tree_len + fdata_sz : 28 + tree_len + fdata_sz + ext_md5_sz]
    oth_md5 = raw[
        28 + tree_len + fdata_sz + ext_md5_sz : 28
        + tree_len
        + fdata_sz
        + ext_md5_sz
        + oth_md5_sz
    ]

    if oth_md5_sz == 48:
        if hashlib.md5(tree).digest() != oth_md5[0:16]:
            raise AssertionError("VPK tree MD5 mismatch")
        if hashlib.md5(ext_md5).digest() != oth_md5[16:32]:
            raise AssertionError("VPK archive MD5 mismatch")
        if (
            hashlib.md5(hdr + tree + fdata + ext_md5 + oth_md5[:32]).digest()
            != oth_md5[32:48]
        ):
            raise AssertionError("VPK whole-file MD5 mismatch")

    pos = 0

    def read_str() -> str:
        nonlocal pos
        end = tree.index(0, pos)
        val = tree[pos:end].decode("utf-8")
        pos = end + 1
        return val

    entries: Dict[str, bytes] = {}
    while True:
        ext = read_str()
        if not ext:
            break
        while True:
            directory = read_str()
            if not directory:
                break
            while True:
                name = read_str()
                if not name:
                    break
                crc, pre_len, idx, off, ln, term = struct.unpack_from(
                    "<IHHIIH", tree, pos
                )
                if term != 0xFFFF:
                    raise AssertionError(f"Bad terminator: {hex(term)}")
                preload = tree[pos + 18 : pos + 18 + pre_len]
                pos += 18 + pre_len
                if idx != 0x7FFF:
                    raise AssertionError(f"Unexpected archive index {idx}")
                content = preload + fdata[off : off + ln]
                actual_crc = zlib.crc32(content) & 0xFFFFFFFF
                if actual_crc != crc:
                    raise AssertionError(
                        f"CRC mismatch for {directory}/{name}.{ext}: {hex(actual_crc)} != {hex(crc)}"
                    )
                if directory == " ":
                    full = f"{name}.{ext}" if ext != " " else name
                else:
                    full = f"{directory}/{name}.{ext}" if ext != " " else f"{directory}/{name}"
                entries[full] = content
    return entries


def build_synthetic_rerl_resource(refs: list[str]) -> bytes:
    """Create a minimal Source 2 compiled resource with a single RERL dependency block."""
    payload = b"".join(r.encode("ascii") + b"\x00" for r in refs) + b"\x00"
    total_size = 16 + 12 + len(payload)
    header = struct.pack("<IHHII", total_size, 12, 1, 8, 1)
    # Block entry starts at offset 16; offsetFieldPos = 20; payloadStart = 28 -> relOffset = 8.
    block_entry = b"RERL" + struct.pack("<II", 8, len(payload))
    return header + block_entry + payload
