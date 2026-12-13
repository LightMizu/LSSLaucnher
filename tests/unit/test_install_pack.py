import unittest
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from tests._helpers import ensure_optional_stubs

ensure_optional_stubs()

from utils.dota_patcher import (
    DOTA_MOD_FOLDER,
    calculate_hashes,
    modify_gameinfo,
    patch_dota,
    restore_dota,
    validate_patch_state,
)
from utils.install_pack import (
    CustomPackInstallError,
    PackFileNotFoundError,
    install_pack,
)


class InstallPackUnitTests(unittest.TestCase):
    def test_install_single_vpk_keeps_legacy_destination_name(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            packs_dir.mkdir()
            (packs_dir / "legacy-pack").write_bytes(b"legacy-vpk")

            dota_path = base / "dota"
            mod_dir = dota_path / "game" / DOTA_MOD_FOLDER
            mod_dir.mkdir(parents=True)
            (mod_dir / "old_file.vpk").write_bytes(b"old")

            with patch("utils.install_pack.APP_DATA_PATH", str(packs_dir)), patch(
                "utils.install_pack.patch_d"
            ) as patch_d:
                install_pack("legacy-pack", dota_path, api=None)

            patch_d.assert_called_once_with(dota_path=str(dota_path))
            self.assertEqual(
                sorted(path.name for path in mod_dir.iterdir()), ["pak01_dir.vpk"]
            )
            self.assertEqual((mod_dir / "pak01_dir.vpk").read_bytes(), b"legacy-vpk")

    def test_install_zip_extracts_all_vpk_files(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            packs_dir.mkdir()
            zip_path = packs_dir / "custom-pack.zip"
            with zipfile.ZipFile(zip_path, "w") as archive:
                archive.writestr("nested/main.vpk", b"main-bytes")
                archive.writestr("nested/deeper/extra.VPK", b"extra-bytes")
                archive.writestr("nested/readme.txt", b"ignore me")

            dota_path = base / "dota"
            mod_dir = dota_path / "game" / DOTA_MOD_FOLDER
            mod_dir.mkdir(parents=True)
            (mod_dir / "old_file.vpk").write_bytes(b"old")

            with patch("utils.install_pack.APP_DATA_PATH", str(packs_dir)), patch(
                "utils.install_pack.patch_d"
            ) as patch_d:
                install_pack("custom-pack.zip", dota_path, api=None)

            patch_d.assert_called_once_with(dota_path=str(dota_path))
            self.assertEqual(
                sorted(path.name for path in mod_dir.iterdir()),
                ["extra.VPK", "main.vpk"],
            )
            self.assertEqual((mod_dir / "main.vpk").read_bytes(), b"main-bytes")
            self.assertEqual((mod_dir / "extra.VPK").read_bytes(), b"extra-bytes")

    def test_install_zip_rejects_duplicate_vpk_basenames(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            packs_dir.mkdir()
            zip_path = packs_dir / "dup-pack.zip"
            with zipfile.ZipFile(zip_path, "w") as archive:
                archive.writestr("dir1/pak01_dir.vpk", b"a")
                archive.writestr("dir2/pak01_dir.vpk", b"b")

            dota_path = base / "dota"
            mod_dir = dota_path / "game" / DOTA_MOD_FOLDER
            mod_dir.mkdir(parents=True)
            old_vpk = mod_dir / "old_file.vpk"
            old_vpk.write_bytes(b"old")

            with patch("utils.install_pack.APP_DATA_PATH", str(packs_dir)), patch(
                "utils.install_pack.patch_d"
            ):
                with self.assertRaises(CustomPackInstallError):
                    install_pack("dup-pack.zip", dota_path, api=None)

            self.assertTrue(old_vpk.exists())

    def test_install_zip_without_vpk_keeps_existing_files(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            packs_dir.mkdir()
            zip_path = packs_dir / "broken-pack.zip"
            with zipfile.ZipFile(zip_path, "w") as archive:
                archive.writestr("nested/readme.txt", b"no vpk here")

            dota_path = base / "dota"
            mod_dir = dota_path / "game" / DOTA_MOD_FOLDER
            mod_dir.mkdir(parents=True)
            old_vpk = mod_dir / "old_file.vpk"
            old_vpk.write_bytes(b"old")

            with patch("utils.install_pack.APP_DATA_PATH", str(packs_dir)), patch(
                "utils.install_pack.patch_d"
            ):
                with self.assertRaises(CustomPackInstallError):
                    install_pack("broken-pack.zip", dota_path, api=None)

            self.assertTrue(old_vpk.exists())
            self.assertEqual(old_vpk.read_bytes(), b"old")

    def test_install_corrupted_zip_keeps_existing_files(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            packs_dir.mkdir()
            zip_path = packs_dir / "corrupted-pack.zip"
            with zipfile.ZipFile(
                zip_path, "w", compression=zipfile.ZIP_STORED
            ) as archive:
                archive.writestr("nested/main.vpk", b"valid-data" * 128)

            data = bytearray(zip_path.read_bytes())
            for i in range(50, len(data) - 50):
                if data[i] not in (0, 255):
                    data[i] ^= 1
                    break
            zip_path.write_bytes(data)

            dota_path = base / "dota"
            mod_dir = dota_path / "game" / DOTA_MOD_FOLDER
            mod_dir.mkdir(parents=True)
            old_vpk = mod_dir / "old_file.vpk"
            old_vpk.write_bytes(b"old")

            with patch("utils.install_pack.APP_DATA_PATH", str(packs_dir)), patch(
                "utils.install_pack.patch_d"
            ):
                with self.assertRaises(CustomPackInstallError):
                    install_pack("corrupted-pack.zip", dota_path, api=None)

            self.assertTrue(old_vpk.exists())
            self.assertEqual(old_vpk.read_bytes(), b"old")

    def test_install_missing_pack_raises_pack_file_not_found(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            packs_dir.mkdir()
            dota_path = base / "dota"

            with patch("utils.install_pack.APP_DATA_PATH", str(packs_dir)), patch(
                "utils.install_pack.patch_d"
            ):
                with self.assertRaises(PackFileNotFoundError):
                    install_pack("missing-pack", dota_path, api=None)


class DotaPatcherUnitTests(unittest.TestCase):
    def test_modify_gameinfo_requires_filesystem_section(self):
        with TemporaryDirectory() as temp_dir:
            gi = Path(temp_dir) / "gameinfo_branchspecific.gi"
            gi.write_text('"GameInfo" { }', encoding="utf-8")
            with self.assertRaises(RuntimeError):
                modify_gameinfo(gi)

    def test_patch_validate_and_restore_dota_signatures_backup(self):
        with TemporaryDirectory() as temp_dir:
            dota_path = Path(temp_dir) / "dota 2 beta"
            gameinfo = dota_path / "game/dota/gameinfo_branchspecific.gi"
            signatures = dota_path / "game/bin/win64/dota.signatures"
            gameinfo.parent.mkdir(parents=True)
            signatures.parent.mkdir(parents=True)

            original_gi = '"GameInfo"\n{\n    FileSystem\n    {\n    }\n}\n'
            original_sig = "DIGEST:ABCD\n"
            gameinfo.write_text(original_gi, encoding="utf-8")
            signatures.write_text(original_sig, encoding="utf-8")

            with patch("utils.dota_patcher.is_dota2_running", return_value=False), patch(
                "utils.dota_patcher.get_default_gi"
            ):
                patch_dota(str(dota_path))

            gi_patched, sig_patched = validate_patch_state(gameinfo, signatures)
            self.assertTrue(gi_patched)
            self.assertTrue(sig_patched)
            sha1, crc32 = calculate_hashes(gameinfo)
            self.assertIn(f"SHA1:{sha1};CRC:{crc32}", signatures.read_text(encoding="utf-8"))
            self.assertTrue(signatures.with_suffix(".signatures_backup").exists())

            restore_dota(str(dota_path))

            self.assertEqual(gameinfo.read_text(encoding="utf-8"), original_gi)
            self.assertEqual(signatures.read_text(encoding="utf-8"), original_sig)
            self.assertFalse((dota_path / "game" / DOTA_MOD_FOLDER).exists())

    def test_restore_falls_back_to_reset_sign_without_backup(self):
        with TemporaryDirectory() as temp_dir:
            dota_path = Path(temp_dir) / "dota 2 beta"
            gameinfo = dota_path / "game/dota/gameinfo_branchspecific.gi"
            signatures = dota_path / "game/bin/win64/dota.signatures"
            gameinfo.parent.mkdir(parents=True)
            signatures.parent.mkdir(parents=True)

            gameinfo.write_text("patched", encoding="utf-8")
            signatures.write_text(
                "HEADER\nDIGEST:1234\n...\\..\\..\\dota\\gameinfo_branchspecific.gi~SHA1:AAA;CRC:BBB",
                encoding="utf-8",
            )

            restore_dota(str(dota_path))
            self.assertEqual(signatures.read_text(encoding="utf-8"), "HEADER\nDIGEST:1234\n")


if __name__ == "__main__":
    unittest.main()
