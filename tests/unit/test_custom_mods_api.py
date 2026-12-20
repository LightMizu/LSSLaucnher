import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import MagicMock, patch

from tests._helpers import ensure_optional_stubs

ensure_optional_stubs()

import webview_api


class CustomModsAPITests(unittest.TestCase):
    def _make_api(self, tmp: Path) -> webview_api.PyWebAPI:
        with patch.object(webview_api, "PERSISTENCE_FILE", tmp / "persistence.json"):
            return webview_api.PyWebAPI()

    def _sample_raw_mod(self, mod_id: int = 42) -> dict:
        return {
            "id": mod_id,
            "owner_id": 7,
            "author": "alice",
            "name": "My Cool HUD",
            "category": "Худы",
            "category_slug": "huds",
            "filename": "cool_hud.vpk",
            "file_type": "vpk",
            "size": 2048,
            "md5": "deadbeef1234567890abcdef",
            "is_public": False,
            "is_owner": True,
            "download_url": "https://s3.example/cool_hud.vpk",
            "preview_url": "https://s3.example/cool_hud.png",
        }

    def test_add_custom_mod_requires_auth(self):
        with TemporaryDirectory() as td:
            base = Path(td)
            mod_file = base / "test.vpk"
            mod_file.write_bytes(b"vpk-bytes")

            wv = self._make_api(base)
            wv.api.token = None
            res = wv.add_custom_local_mod("Худы", "Test", str(mod_file))
            self.assertFalse(res["ok"])
            self.assertIn("Войдите", res["error"])

    def test_add_custom_mod_rejects_non_admin(self):
        with TemporaryDirectory() as td:
            base = Path(td)
            mod_file = base / "test.vpk"
            mod_file.write_bytes(b"vpk-bytes")

            wv = self._make_api(base)
            wv.api.token = "Bearer user-token"
            with patch.object(
                wv.api, "get_me", return_value=(200, {"id": 5, "role": "user"})
            ):
                self.assertFalse(wv.can_manage_custom_mods())
                res = wv.add_custom_local_mod("Худы", "Test", str(mod_file))
                self.assertFalse(res["ok"])
                self.assertIn("администратор", res["error"])

                del_res = wv.delete_custom_local_mod("api-mod-42")
                self.assertFalse(del_res["ok"])
                self.assertIn("администратор", del_res["error"])

    def test_upload_list_and_delete_custom_mod_via_api(self):
        with TemporaryDirectory() as td:
            base = Path(td)
            mod_file = base / "cool_hud.vpk"
            mod_file.write_bytes(b"vpk-content")
            raw = self._sample_raw_mod(42)

            wv = self._make_api(base)
            wv.api.token = "Bearer test-token"

            with patch.object(
                wv.api, "get_me", return_value=(200, {"id": 1, "role": "admin"})
            ), patch.object(
                wv.api, "upload_custom_mod", return_value=(201, raw)
            ) as mock_upload, patch.object(
                webview_api, "get_folder", return_value=str(base)
            ):
                self.assertTrue(wv.can_manage_custom_mods())
                res = wv.add_custom_local_mod("Худы", "My Cool HUD", str(mod_file))
                self.assertTrue(res["ok"])
                self.assertEqual(res["mod"]["id"], "api-mod-42")
                self.assertEqual(res["mod"]["previews"], ["https://s3.example/cool_hud.png"])
                self.assertTrue(res["mod"]["isCustom"])
                mock_upload.assert_called_once()

            with patch.object(
                wv.api, "get_custom_mods", return_value=(200, [raw])
            ), patch.object(
                wv, "_get_mods_root", return_value=base / "no_catalog"
            ), patch.object(
                webview_api, "get_folder", return_value=str(base)
            ):
                mods = wv.get_local_mods()
                self.assertEqual(len(mods), 1)
                self.assertEqual(mods[0]["id"], "api-mod-42")
                self.assertEqual(mods[0]["author"], "alice")

            cache_dir = base / "cache" / "api_mods"
            cache_dir.mkdir(parents=True, exist_ok=True)
            cached = cache_dir / "42_deadbeef12345678.vpk"
            cached.write_bytes(b"cached")

            with patch.object(
                wv.api, "delete_custom_mod", return_value=(200, {"ok": True})
            ) as mock_del, patch.object(
                webview_api, "get_folder", return_value=str(base)
            ), patch.object(
                webview_api, "PERSISTENCE_FILE", base / "persistence.json"
            ):
                del_res = wv.delete_custom_local_mod("api-mod-42")
                self.assertTrue(del_res["ok"])
                mock_del.assert_called_once_with(42)
                self.assertNotIn("api-mod-42", wv._api_mods_cache)
                self.assertFalse(cached.exists())

    def test_install_api_mod_downloads_to_cache_and_installs_vpk(self):
        with TemporaryDirectory() as td:
            base = Path(td)
            dota_dir = base / "dota2"
            vpk_dir = dota_dir / "game" / webview_api.DOTA_MOD_FOLDER
            vpk_dir.mkdir(parents=True, exist_ok=True)
            (vpk_dir / "pak01_dir.vpk").write_bytes(b"main-pack")

            raw = self._sample_raw_mod(99)
            wv = self._make_api(base)
            wv.api.token = "Bearer test-token"

            mock_resp = MagicMock()
            mock_resp.__enter__.return_value = mock_resp
            mock_resp.__exit__.return_value = False
            mock_resp.raise_for_status.return_value = None
            mock_resp.iter_content.return_value = [b"downloaded-vpk-bytes"]

            with patch.object(
                wv, "_ensure_dota_path", return_value=str(dota_dir)
            ), patch.object(
                wv, "_get_mods_root", return_value=base / "no_catalog"
            ), patch.object(
                wv.api, "get_custom_mod", return_value=(200, raw)
            ), patch.object(
                webview_api, "patch_dota"
            ), patch.object(
                webview_api, "get_folder", return_value=str(base)
            ), patch.object(
                webview_api, "PERSISTENCE_FILE", base / "persistence.json"
            ), patch(
                "requests.get", return_value=mock_resp
            ):
                res = wv.install_local_mods(["api-mod-99"])
                self.assertTrue(res["ok"])
                self.assertEqual(res["installed"], ["api-mod-99"])
                self.assertEqual((vpk_dir / "pak01_dir.vpk").read_bytes(), b"main-pack")
                self.assertEqual(
                    (vpk_dir / "pak10_dir.vpk").read_bytes(), b"downloaded-vpk-bytes"
                )

    def test_sanitize_sfnt_downgrades_os2_v5_with_96_bytes(self):
        import struct

        # Build minimal SFNT with 'head' (54B) and 'OS/2' (96B claiming version 5)
        head_data = bytearray(54)
        os2_data = bytearray(96)
        struct.pack_into(">H", os2_data, 0, 5)  # invalid v5 with 96 bytes

        header = struct.pack(">4sHHHH", b"OTTO", 2, 32, 1, 0)
        head_off = 12 + 2 * 16
        os2_off = head_off + 56  # 4-byte aligned
        rec_head = struct.pack(">4sIII", b"head", 0, head_off, len(head_data))
        rec_os2 = struct.pack(">4sIII", b"OS/2", 0, os2_off, len(os2_data))
        raw = header + rec_head + rec_os2 + bytes(head_data) + b"\x00\x00" + bytes(os2_data)

        fixed = webview_api.PyWebAPI._sanitize_sfnt_for_browser(raw)
        self.assertEqual(struct.unpack_from(">H", fixed, os2_off)[0], 4)


if __name__ == "__main__":
    unittest.main()
