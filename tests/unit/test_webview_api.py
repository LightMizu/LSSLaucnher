import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import MagicMock, patch

from tests._helpers import ensure_optional_stubs

ensure_optional_stubs()

import webview_api
from utils.install_pack import PackFileNotFoundError


class WebViewAPIUnitTests(unittest.TestCase):
    def _make_api(self, tmp: Path) -> webview_api.PyWebAPI:
        with patch.object(webview_api, "PERSISTENCE_FILE", tmp / "persistence.json"):
            return webview_api.PyWebAPI()

    def test_open_pack_and_log_dirs_use_cross_platform_open_folder(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            logs_dir = base / "logs"
            packs_dir.mkdir()
            logs_dir.mkdir()

            api = self._make_api(base)

            with patch.object(webview_api, "APP_DATA_PATH", str(packs_dir)), patch.object(
                webview_api, "open_folder"
            ) as mock_open:
                api.open_pack_dir()
                mock_open.assert_called_once_with(packs_dir)

            with patch.object(webview_api, "get_folder", return_value=str(base)), patch.object(
                webview_api, "open_folder"
            ) as mock_open:
                api.open_log_folder()
                mock_open.assert_called_once_with(logs_dir)

    def test_open_log_folder_missing_does_not_raise_name_error(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            api = self._make_api(base)
            with patch.object(webview_api, "get_folder", return_value=str(base)), patch.object(
                webview_api, "open_folder"
            ) as mock_open:
                api.open_log_folder()
                mock_open.assert_not_called()

    def test_delete_cache_handles_missing_and_existing_dir(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            api = self._make_api(base)
            api.files_cache = [{"id": 1}]

            with patch.object(webview_api, "APP_DATA_PATH", str(packs_dir)):
                res_missing = api.delete_cache()
                self.assertEqual(res_missing, {"ok": True})
                self.assertIsNone(api.files_cache)

                packs_dir.mkdir()
                (packs_dir / "file1").write_bytes(b"abc")
                api.files_cache = [{"id": 1}]
                res_existing = api.delete_cache()
                self.assertEqual(res_existing, {"ok": True})
                self.assertFalse(packs_dir.exists())
                self.assertIsNone(api.files_cache)

    def test_install_pack_distinguishes_missing_pack_vs_invalid_dota_dir(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            api = self._make_api(base)
            api.state["dota_path"] = str(base / "dota")
            mock_window = MagicMock()

            with patch.object(api, "_get_window", return_value=mock_window), patch.object(
                webview_api, "install_pack_func", side_effect=PackFileNotFoundError("pack")
            ):
                api.install_pack("123")
                msg = mock_window.evaluate_js.call_args[0][0]
                self.assertIn("Файл пака не найден", msg)

            mock_window.reset_mock()
            with patch.object(api, "_get_window", return_value=mock_window), patch.object(
                webview_api, "install_pack_func", side_effect=FileNotFoundError("dota")
            ):
                api.install_pack("123")
                msg = mock_window.evaluate_js.call_args[0][0]
                self.assertIn("неверная директория Dota 2", msg)

    def test_open_pack_screenshots_supports_both_keys_and_fallback(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            api = self._make_api(base)

            for payload, expected in [
                ({"screenshots": "https://example.com/new"}, "https://example.com/new"),
                ({"screenshost": "https://example.com/old"}, "https://example.com/old"),
                ({}, "https://t.me/screenshotsofpacks"),
            ]:
                with patch.object(api.api, "get_file", return_value=(200, payload)), patch.object(
                    webview_api.webbrowser, "open"
                ) as mock_browser, patch.object(
                    webview_api.threading,
                    "Thread",
                    side_effect=lambda target, daemon: MagicMock(start=target),
                ):
                    api.open_pack_screenshots("1")
                    mock_browser.assert_called_once_with(expected)

    def test_settings_and_favorites_persistence(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            dota_dir = base / "dota"
            dota_dir.mkdir()
            persist = base / "persistence.json"

            with patch.object(webview_api, "PERSISTENCE_FILE", persist):
                api = webview_api.PyWebAPI()
                res = api.set_game_folder({"path": str(dota_dir)})
                self.assertTrue(res["ok"])
                api.on_change_sound(False)
                api.toggle_favorite("7", True)

                reloaded = webview_api.PyWebAPI()
                self.assertEqual(reloaded.get_favorites(), ["7"])
                settings = reloaded.get_settings()
                self.assertEqual(settings["gameFolder"], str(dota_dir.resolve()))
                self.assertFalse(settings["soundEnabled"])

    def test_start_and_download_mix_uses_local_merger(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            packs_dir.mkdir()
            dota_dir = base / "dota"
            dota_dir.mkdir()

            api = self._make_api(base)
            api.state["dota_path"] = str(dota_dir)
            mock_window = MagicMock()

            p1_file = packs_dir / webview_api.get_uuid_file("10")
            p2_file = packs_dir / webview_api.get_uuid_file("20")
            p1_file.write_bytes(b"p1")
            p2_file.write_bytes(b"p2")

            def fake_merge(
                main_pack_path,
                sub_pack_path,
                output_path,
                dota_path=None,
                stop_event=None,
                on_process_start=None,
            ):
                self.assertEqual(main_pack_path, p1_file)
                self.assertEqual(sub_pack_path, p2_file)
                self.assertEqual(dota_path, str(dota_dir))
                output_path.write_bytes(b"merged-vpk")
                return output_path

            with patch.object(webview_api, "APP_DATA_PATH", str(packs_dir)), patch.object(
                api, "_get_window", return_value=mock_window
            ), patch.object(
                webview_api, "merge_packs_locally", side_effect=fake_merge
            ), patch.object(
                webview_api.threading,
                "Thread",
                side_effect=lambda target, daemon: MagicMock(start=target),
            ):
                api.start_mix("10", "20")
                self.assertEqual(api.current_mix_output, "mix_10_20")
                self.assertTrue((packs_dir / "mix_10_20").is_file())
                mock_window.evaluate_js.assert_called_with(
                    'window.__lsslauncher_on_mix_ready?.("merge")'
                )

            mock_window.reset_mock()
            with patch.object(
                webview_api, "PERSISTENCE_FILE", base / "persistence.json"
            ), patch.object(api, "_get_window", return_value=mock_window), patch.object(
                webview_api, "install_pack_func"
            ) as mock_install, patch.object(
                webview_api.threading,
                "Thread",
                side_effect=lambda target, daemon: MagicMock(start=target),
            ):
                api.download_mix()
                mock_install.assert_called_once_with("mix_10_20", str(dota_dir), api.api)
                js_calls = [c[0][0] for c in mock_window.evaluate_js.call_args_list]
                self.assertIn("window.__lsslauncher_on_mix_done?.()", js_calls)

    def test_start_mix_rejects_same_pack_id(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            api = self._make_api(base)
            mock_window = MagicMock()

            with patch.object(api, "_get_window", return_value=mock_window), patch.object(
                webview_api.threading,
                "Thread",
                side_effect=lambda target, daemon: MagicMock(start=target),
            ):
                api.start_mix("10", "10")
                msg = mock_window.evaluate_js.call_args[0][0]
                self.assertIn("__lsslauncher_on_mix_error", msg)

    def test_cancel_mix_terminates_active_process_and_event(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            api = self._make_api(base)
            ev = webview_api.threading.Event()
            proc = MagicMock()
            proc.poll.return_value = None
            api._mix_stop_event = ev
            api._mix_process = proc
            api.mix_running = True

            api.cancel_mix()

            self.assertFalse(api.mix_running)
            self.assertTrue(ev.is_set())
            proc.terminate.assert_called_once()


if __name__ == "__main__":
    unittest.main()
