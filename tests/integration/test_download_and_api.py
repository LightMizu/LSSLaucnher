import gzip
import hashlib
import json
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from urllib.parse import parse_qs

from tests._helpers import ensure_optional_stubs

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
    HAS_REAL_HTTP_LIBS, "Integration HTTP tests require real requests and aiohttp"
)
class DownloadAndAPIIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.raw_payload = (b"LSS-VPK-PAYLOAD-" * 4096) + b"END"
        cls.raw_md5 = hashlib.md5(cls.raw_payload).hexdigest()
        cls.gz_payload = gzip.compress(cls.raw_payload)
        cls.download_hits = 0

        class MockBackendHandler(BaseHTTPRequestHandler):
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
                    if form.get("username") == "good" and form.get("password") == "pass":
                        if form.get("hwid") == "bad-hwid":
                            self._send_json(409, {"detail": "Invalid HWID"})
                        else:
                            self._send_json(
                                200,
                                {"token_type": "bearer", "access_token": "tok-123"},
                            )
                    else:
                        self._send_json(401, {"detail": "Incorrect username or password"})
                    return
                self._send_json(404, {"detail": "not found"})

            def do_GET(self):
                if self.path == "/users/me":
                    if self.headers.get("Authorization") == "Bearer tok-123":
                        self._send_json(200, {"username": "good"})
                    else:
                        self._send_json(401, {"detail": "unauthorized"})
                    return

                if self.path.startswith("/files/"):
                    tail = self.path[len("/files/") :]
                    if not tail or tail.startswith("?"):
                        self._send_json(
                            200,
                            [{"id": 1, "name": "Test Pack", "size": len(cls.raw_payload)}],
                        )
                        return
                    if tail == "1":
                        base = f"http://127.0.0.1:{cls.server.server_port}"
                        self._send_json(
                            200,
                            {
                                "id": 1,
                                "name": "Test Pack",
                                "download_url": f"{base}/blob/range.gz",
                                "md5": cls.raw_md5,
                            },
                        )
                        return

                if self.path == "/blob/range.gz":
                    cls.download_hits += 1
                    data = cls.gz_payload
                    range_hdr = self.headers.get("Range")
                    if range_hdr and range_hdr.startswith("bytes="):
                        start_s, end_s = range_hdr[6:].split("-", 1)
                        start = int(start_s)
                        end = int(end_s) if end_s else len(data) - 1
                        end = min(end, len(data) - 1)
                        chunk = data[start : end + 1]
                        self.send_response(206)
                        self.send_header("Content-Range", f"bytes {start}-{end}/{len(data)}")
                        self.send_header("Content-Length", str(len(chunk)))
                        self.end_headers()
                        self.wfile.write(chunk)
                    else:
                        self.send_response(200)
                        self.send_header("Content-Length", str(len(data)))
                        self.end_headers()
                        self.wfile.write(data)
                    return

                if self.path == "/blob/norange.gz":
                    cls.download_hits += 1
                    data = cls.gz_payload
                    self.send_response(200)
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                    return

                self._send_json(404, {"detail": "not found"})

        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), MockBackendHandler)
        cls.base_url = f"http://127.0.0.1:{cls.server.server_port}"
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        self.__class__.download_hits = 0

    def test_auth_and_files_endpoints_against_http_server(self):
        import utils.api as api_mod

        with patch.object(api_mod, "URL", self.base_url):
            client = api_mod.API()
            self.assertEqual(client.get_token("wrong", "pass", "hw1"), 401)
            self.assertEqual(client.get_token("good", "pass", "bad-hwid"), 409)
            self.assertEqual(client.get_token("good", "pass", "hw1"), 200)
            self.assertEqual(client.token, "Bearer tok-123")

            code, me = client.get_me("hw1")
            self.assertEqual(code, 200)
            self.assertEqual(me["username"], "good")

            code, files = client.get_files(0, 10)
            self.assertEqual(code, 200)
            self.assertEqual(len(files), 1)

            code, info = client.get_file(1)
            self.assertEqual(code, 200)
            self.assertEqual(info["md5"], self.raw_md5)

    def test_download_range_single_fallback_md5_cache_and_cancel(self):
        import utils.api as api_mod

        with TemporaryDirectory() as temp_dir:
            packs_dir = Path(temp_dir)
            with patch.object(api_mod, "URL", self.base_url), patch.object(
                api_mod, "APP_DATA_PATH", str(packs_dir)
            ):
                client = api_mod.API(token="Bearer tok-123")

                # 1. Range-supported download + gzip extraction.
                progress = list(
                    client.download_file(
                        f"{self.base_url}/blob/range.gz", "pack_range", self.raw_md5
                    )
                )
                self.assertTrue(progress)
                self.assertEqual(progress[-1], 100.0)
                self.assertEqual((packs_dir / "pack_range").read_bytes(), self.raw_payload)
                self.assertFalse((packs_dir / "pack_range.gz").exists())

                # 2. MD5 cache hit skips network completely.
                hits_before = self.download_hits
                skipped = list(
                    client.download_file(
                        f"{self.base_url}/blob/range.gz", "pack_range", self.raw_md5
                    )
                )
                self.assertEqual(skipped, [])
                self.assertEqual(self.download_hits, hits_before)

                # 3. Single-threaded fallback when server ignores Range (returns 200).
                fallback_progress = list(
                    client.download_file(
                        f"{self.base_url}/blob/norange.gz", "pack_single", self.raw_md5
                    )
                )
                self.assertTrue(fallback_progress)
                self.assertEqual((packs_dir / "pack_single").read_bytes(), self.raw_payload)

                # 4. Pre-set stop_event aborts cleanly without leaving files.
                ev = threading.Event()
                ev.set()
                cancelled = list(
                    client.download_file(
                        f"{self.base_url}/blob/range.gz",
                        "pack_cancelled",
                        self.raw_md5,
                        stop_event=ev,
                    )
                )
                self.assertEqual(cancelled, [])
                self.assertFalse((packs_dir / "pack_cancelled").exists())
                self.assertFalse((packs_dir / "pack_cancelled.gz").exists())


if __name__ == "__main__":
    unittest.main()
