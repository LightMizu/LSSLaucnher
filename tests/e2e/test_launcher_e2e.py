import gzip
import hashlib
import json
import threading
import time
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from urllib.parse import parse_qs

from tests._helpers import (
    build_multichunk_vpk_v2,
    build_synthetic_rerl_resource,
    build_vpk_v2,
    ensure_optional_stubs,
    read_and_verify_vpk_v2,
)

ensure_optional_stubs()

try:
    import aiohttp as _real_aiohttp
    import requests as _real_requests

    HAS_REAL_HTTP_LIBS = hasattr(_real_requests, "Session") and hasattr(
        _real_aiohttp, "ClientSession"
    ) and hasattr(_real_aiohttp, "__file__")
except Exception:
    HAS_REAL_HTTP_LIBS = False


@unittest.skipUnless(
    HAS_REAL_HTTP_LIBS, "E2E launcher tests require real requests and aiohttp"
)
class LauncherEndToEndTests(unittest.TestCase):
    def test_full_login_download_local_merge_install_and_uninstall_workflow(self):
        import utils.api as api_mod
        import utils.dota_patcher as patcher_mod
        import utils.install_pack as install_mod
        import webview_api

        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            packs_dir = base / "packs"
            dota_dir = base / "dota 2 beta"
            persist_file = base / "persistence.json"

            # 1. Prepare realistic fake Dota 2 directory (vanilla multi-chunk VPK + gameinfo + signatures).
            gameinfo_path = dota_dir / "game" / "dota" / "gameinfo_branchspecific.gi"
            signatures_path = dota_dir / "game" / "bin" / "win64" / "dota.signatures"
            vanilla_vpk_path = dota_dir / "game" / "dota" / "pak01_dir.vpk"

            original_gi = (
                '"GameInfo"\n{\n\tgame "Dota 2"\n\tFileSystem\n\t{\n\t\tSteamAppId 570\n\t}\n}\n'
            )
            original_sig = "DIGEST:E2E00001\n"
            gameinfo_path.parent.mkdir(parents=True, exist_ok=True)
            signatures_path.parent.mkdir(parents=True, exist_ok=True)
            gameinfo_path.write_text(original_gi, encoding="utf-8")
            signatures_path.write_text(original_sig, encoding="utf-8")

            vanilla_items = b'''"items_game"
{
\t"items"
\t{
\t\t"10"
\t\t{
\t\t\t"name" "Default SF Arms"
\t\t\t"used_by_heroes" { "npc_dota_hero_nevermore" "1" }
\t\t\t"model_player" "models/heroes/nevermore/default_arms.vmdl"
\t\t}
\t\t"20"
\t\t{
\t\t\t"name" "Default Axe Weapon"
\t\t\t"used_by_heroes" { "npc_dota_hero_axe" "1" }
\t\t\t"model_player" "models/heroes/axe/default_axe.vmdl"
\t\t}
\t}
}
'''
            build_multichunk_vpk_v2(
                vanilla_vpk_path, {"scripts/items/items_game.txt": vanilla_items}
            )

            # 2. Build two realistic VPK v2 mod packs to serve over HTTP as .gz files.
            pack1_vpk = build_vpk_v2(
                base / "server_pack1.vpk",
                {
                    "scripts/items/items_game.txt": b'''"items_game"{
\t"items"{
\t\t"10"{
\t\t\t"name" "Main Pack SF Arcana"
\t\t\t"used_by_heroes" { "npc_dota_hero_nevermore" "1" }
\t\t\t"model_player" "models/heroes/nevermore/sf_arcana.vmdl"
\t\t}
\t\t"20"{
\t\t\t"name" "Default Axe Weapon"
\t\t\t"used_by_heroes" { "npc_dota_hero_axe" "1" }
\t\t\t"model_player" "models/heroes/axe/default_axe.vmdl"
\t\t}
\t}
}
''',
                    "models/heroes/nevermore/sf_arcana.vmdl_c": b"sf-arcana-model",
                },
            ).read_bytes()

            axe_model = build_synthetic_rerl_resource(
                ["materials/models/heroes/axe/e2e_axe.vmat"]
            )
            pack2_vpk = build_vpk_v2(
                base / "server_pack2.vpk",
                {
                    "scripts/items/items_game.txt": b'''"items_game"{
\t"items"{
\t\t"10"{
\t\t\t"name" "Secondary Conflicting SF"
\t\t\t"used_by_heroes" { "npc_dota_hero_nevermore" "1" }
\t\t\t"model_player" "models/heroes/nevermore/sub_sf.vmdl"
\t\t}
\t\t"20"{
\t\t\t"name" "Secondary Immortal Axe"
\t\t\t"used_by_heroes" { "npc_dota_hero_axe" "1" }
\t\t\t"model_player" "models/heroes/axe/immortal_axe.vmdl"
\t\t}
\t}
}
''',
                    "models/heroes/nevermore/sub_sf.vmdl_c": b"sf-blocked",
                    "models/heroes/axe/immortal_axe.vmdl_c": axe_model,
                    "materials/models/heroes/axe/e2e_axe.vmat_c": b"axe-mat-bytes",
                },
            ).read_bytes()

            blobs = {
                "1": (gzip.compress(pack1_vpk), hashlib.md5(pack1_vpk).hexdigest(), len(pack1_vpk)),
                "2": (gzip.compress(pack2_vpk), hashlib.md5(pack2_vpk).hexdigest(), len(pack2_vpk)),
            }

            class E2EBackendHandler(BaseHTTPRequestHandler):
                def log_message(self, format, *args):
                    return

                def _send_json(self, code: int, body):
                    encoded = json.dumps(body).encode("utf-8")
                    self.send_response(code)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Content-Length", str(len(encoded)))
                    self.end_headers()
                    self.wfile.write(encoded)

                def do_POST(self):
                    length = int(self.headers.get("Content-Length", 0))
                    raw = self.rfile.read(length).decode("utf-8")
                    if self.path == "/auth/token":
                        form = {k: v[0] for k, v in parse_qs(raw).items()}
                        if form.get("username") == "player" and form.get("password") == "secret":
                            self._send_json(
                                200,
                                {"token_type": "bearer", "access_token": "e2e-token"},
                            )
                            return
                        self._send_json(401, {"detail": "Incorrect username or password"})
                        return
                    self._send_json(404, {"detail": "not found"})

                def do_GET(self):
                    if self.path == "/users/me":
                        if self.headers.get("Authorization") == "Bearer e2e-token":
                            self._send_json(200, {"username": "player"})
                        else:
                            self._send_json(401, {"detail": "unauthorized"})
                        return

                    if self.path.startswith("/files/"):
                        tail = self.path[len("/files/") :]
                        if not tail or tail.startswith("?"):
                            self._send_json(
                                200,
                                [
                                    {"id": 1, "name": "Main SF Pack", "size": blobs["1"][2]},
                                    {"id": 2, "name": "Sub Axe Pack", "size": blobs["2"][2]},
                                ],
                            )
                            return
                        if tail in blobs:
                            port = self.server.server_port
                            self._send_json(
                                200,
                                {
                                    "id": int(tail),
                                    "name": f"Pack {tail}",
                                    "download_url": f"http://127.0.0.1:{port}/dl/{tail}.gz",
                                    "md5": blobs[tail][1],
                                },
                            )
                            return

                    if self.path.startswith("/dl/") and self.path.endswith(".gz"):
                        pid = self.path[len("/dl/") : -len(".gz")]
                        if pid in blobs:
                            data = blobs[pid][0]
                            range_hdr = self.headers.get("Range")
                            if range_hdr and range_hdr.startswith("bytes="):
                                s, e = range_hdr[6:].split("-", 1)
                                start = int(s)
                                end = min(int(e) if e else len(data) - 1, len(data) - 1)
                                chunk = data[start : end + 1]
                                self.send_response(206)
                                self.send_header(
                                    "Content-Range", f"bytes {start}-{end}/{len(data)}"
                                )
                                self.send_header("Content-Length", str(len(chunk)))
                                self.end_headers()
                                self.wfile.write(chunk)
                            else:
                                self.send_response(200)
                                self.send_header("Content-Length", str(len(data)))
                                self.end_headers()
                                self.wfile.write(data)
                            return

                    self._send_json(404, {"detail": "not found"})

            server = ThreadingHTTPServer(("127.0.0.1", 0), E2EBackendHandler)
            base_url = f"http://127.0.0.1:{server.server_port}"
            srv_thread = threading.Thread(target=server.serve_forever, daemon=True)
            srv_thread.start()

            js_events: list[str] = []
            ready_ev = threading.Event()
            done_ev = threading.Event()
            error_ev = threading.Event()

            class FakeWindow:
                def evaluate_js(self, script: str):
                    js_events.append(script)
                    if "__lsslauncher_on_mix_ready" in script:
                        ready_ev.set()
                    elif "__lsslauncher_on_mix_done" in script:
                        done_ev.set()
                    elif "__lsslauncher_on_mix_error" in script:
                        error_ev.set()

            fake_window = FakeWindow()

            try:
                with patch.object(api_mod, "URL", base_url), patch.object(
                    api_mod, "APP_DATA_PATH", str(packs_dir)
                ), patch.object(install_mod, "APP_DATA_PATH", str(packs_dir)), patch.object(
                    webview_api, "APP_DATA_PATH", str(packs_dir)
                ), patch.object(
                    webview_api, "PERSISTENCE_FILE", persist_file
                ), patch.object(
                    patcher_mod, "is_dota2_running", return_value=False
                ), patch.object(
                    patcher_mod, "get_default_gi"
                ), patch.object(
                    webview_api, "playsound"
                ), patch(
                    "utils.hwid.get_hwid", return_value="e2e-hwid"
                ), patch(
                    "utils.auth.get_hwid", return_value="e2e-hwid"
                ):
                    app = webview_api.PyWebAPI()
                    app._get_window = lambda: fake_window

                    # Configure Dota path and authenticate.
                    self.assertTrue(app.set_game_folder(str(dota_dir))["ok"])
                    self.assertEqual(app.login("player", "secret", remember=True), 200)
                    self.assertTrue(app.is_login())

                    # Load shop catalog.
                    items = app.get_shop_items()
                    self.assertEqual(len(items), 2)
                    self.assertFalse(items[0]["isDownloaded"])
                    self.assertFalse(items[1]["isDownloaded"])

                    # Start local mix (auto-downloads both packs + runs real Go packmerger).
                    app.start_mix("1", "2")
                    finished = ready_ev.wait(timeout=30)
                    if error_ev.is_set():
                        self.fail(f"Mix emitted error: {js_events}")
                    self.assertTrue(finished, f"Timed out waiting for mix ready: {js_events}")
                    self.assertEqual(app.current_mix_output, "mix_1_2")

                    # Install the merged pack into Dota 2.
                    app.download_mix()
                    installed_ok = done_ev.wait(timeout=30)
                    if error_ev.is_set():
                        self.fail(f"Install emitted error: {js_events}")
                    self.assertTrue(installed_ok, f"Timed out waiting for mix done: {js_events}")

                    # Verify installed VPK integrity and contents.
                    installed_vpk = dota_dir / "game" / patcher_mod.DOTA_MOD_FOLDER / "pak01_dir.vpk"
                    self.assertTrue(installed_vpk.is_file())
                    entries = read_and_verify_vpk_v2(installed_vpk)

                    self.assertEqual(
                        entries["models/heroes/nevermore/sf_arcana.vmdl_c"], b"sf-arcana-model"
                    )
                    self.assertNotIn("models/heroes/nevermore/sub_sf.vmdl_c", entries)
                    self.assertEqual(entries["models/heroes/axe/immortal_axe.vmdl_c"], axe_model)
                    self.assertEqual(
                        entries["materials/models/heroes/axe/e2e_axe.vmat_c"], b"axe-mat-bytes"
                    )

                    merged_items_txt = entries["scripts/items/items_game.txt"].decode("utf-8")
                    self.assertIn("Main Pack SF Arcana", merged_items_txt)
                    self.assertNotIn("Secondary Conflicting SF", merged_items_txt)
                    self.assertIn("Secondary Immortal Axe", merged_items_txt)

                    # Verify Dota 2 patch state.
                    gi_patched, sig_patched = patcher_mod.validate_patch_state(
                        gameinfo_path, signatures_path
                    )
                    self.assertTrue(gi_patched)
                    self.assertTrue(sig_patched)

                    # Uninstall pack and verify full restoration of Dota 2.
                    app.uninstall_pack()
                    self.assertEqual(app.get_installed_packs(), [])
                    self.assertFalse((dota_dir / "game" / patcher_mod.DOTA_MOD_FOLDER).exists())
                    self.assertEqual(gameinfo_path.read_text(encoding="utf-8"), original_gi)
                    self.assertEqual(signatures_path.read_text(encoding="utf-8"), original_sig)
                    self.assertTrue(
                        any("__lsslauncher_on_delete_pack_done" in e for e in js_events)
                    )
                    # Give any daemon thread a brief moment to wind down cleanly.
                    time.sleep(0.05)
            finally:
                server.shutdown()
                server.server_close()


if __name__ == "__main__":
    unittest.main()
