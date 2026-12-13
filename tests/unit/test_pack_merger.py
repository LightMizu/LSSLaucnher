import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import MagicMock, patch

from tests._helpers import ensure_optional_stubs

ensure_optional_stubs()

from utils import pack_merger
from utils.pack_merger import PackMergerError, find_packmerger_binary, merge_packs_locally


class PackMergerUnitTests(unittest.TestCase):
    def test_find_packmerger_binary_prefers_meipass(self):
        with TemporaryDirectory() as temp_dir:
            meipass = Path(temp_dir)
            bin_name = pack_merger._binary_name()
            bundled = meipass / "packmerger" / bin_name
            bundled.parent.mkdir(parents=True)
            bundled.write_bytes(b"bin")

            with patch.object(pack_merger.sys, "_MEIPASS", str(meipass), create=True):
                found = find_packmerger_binary()
            self.assertEqual(found, bundled)

    def test_merge_packs_locally_errors_when_input_missing(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            p1 = base / "p1.vpk"
            p2 = base / "p2.vpk"
            out = base / "out.vpk"

            with self.assertRaises(PackMergerError):
                merge_packs_locally(p1, p2, out)

            p1.write_bytes(b"x")
            with self.assertRaises(PackMergerError):
                merge_packs_locally(p1, p2, out)

    def test_merge_packs_locally_builds_args_with_and_without_vanilla(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            p1 = base / "p1.vpk"
            p2 = base / "p2.vpk"
            out = base / "out.vpk"
            dota_dir = base / "dota"
            vanilla = dota_dir / "game" / "dota" / "pak01_dir.vpk"
            p1.write_bytes(b"p1")
            p2.write_bytes(b"p2")
            vanilla.parent.mkdir(parents=True)
            vanilla.write_bytes(b"vanilla")

            captured_cmd = []
            progress_events = []

            class FakeProc:
                def __init__(self, cmd, **_kwargs):
                    captured_cmd.append(cmd)
                    self.stdout = iter(["PROGRESS:15\n", "PROGRESS:100\n", "Merged\n"])
                    self.stderr = iter([])
                    out.write_bytes(b"merged")

                def poll(self):
                    return 0

                def wait(self, timeout=None):
                    return 0

                def terminate(self):
                    pass

                def kill(self):
                    pass

            with patch.object(
                pack_merger, "_ensure_packmerger_binary", return_value=Path("/bin/packmerger")
            ), patch.object(pack_merger.subprocess, "Popen", side_effect=FakeProc):
                res = merge_packs_locally(
                    p1,
                    p2,
                    out,
                    dota_path=dota_dir,
                    on_progress=progress_events.append,
                )

            self.assertEqual(res, out)
            self.assertEqual(progress_events, [15.0, 100.0])
            self.assertIn("-vanilla", captured_cmd[0])
            self.assertIn(str(vanilla), captured_cmd[0])

            # Without vanilla file present: should omit -vanilla flag.
            vanilla.unlink()
            captured_cmd.clear()
            with patch.object(
                pack_merger, "_ensure_packmerger_binary", return_value=Path("/bin/packmerger")
            ), patch.object(pack_merger.subprocess, "Popen", side_effect=FakeProc):
                merge_packs_locally(p1, p2, out, dota_path=dota_dir)

            self.assertNotIn("-vanilla", captured_cmd[0])

    def test_merge_packs_locally_raises_on_nonzero_exit(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            p1 = base / "p1.vpk"
            p2 = base / "p2.vpk"
            out = base / "out.vpk"
            p1.write_bytes(b"p1")
            p2.write_bytes(b"p2")

            fake_proc = MagicMock()
            fake_proc.stdout = iter([])
            fake_proc.stderr = iter(["error: bad VPK\n"])
            fake_proc.wait.return_value = 1
            fake_proc.poll.return_value = 1

            with patch.object(
                pack_merger, "_ensure_packmerger_binary", return_value=Path("/bin/packmerger")
            ), patch.object(pack_merger.subprocess, "Popen", return_value=fake_proc):
                with self.assertRaises(PackMergerError) as ctx:
                    merge_packs_locally(p1, p2, out)

            self.assertIn("bad VPK", str(ctx.exception))

    def test_merge_packs_locally_reports_stages_and_clamps_progress(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            p1 = base / "p1.vpk"
            p2 = base / "p2.vpk"
            out = base / "out.vpk"
            p1.write_bytes(b"p1")
            p2.write_bytes(b"p2")

            progress_events = []
            stage_events = []

            class FakeProc:
                def __init__(self, _cmd, **_kwargs):
                    self.stdout = iter(
                        [
                            "STAGE:opening\n",
                            "PROGRESS:5\n",
                            "PROGRESS:nan\n",
                            "PROGRESS:inf\n",
                            "STAGE:writing_vpk\n",
                            "PROGRESS:82\n",
                            "PROGRESS:120\n",
                            "STAGE:done\n",
                        ]
                    )
                    self.stderr = iter([])
                    out.write_bytes(b"merged")

                def poll(self):
                    return 0

                def wait(self, timeout=None):
                    return 0

                def terminate(self):
                    pass

                def kill(self):
                    pass

            with patch.object(
                pack_merger, "_ensure_packmerger_binary", return_value=Path("/bin/packmerger")
            ), patch.object(pack_merger.subprocess, "Popen", side_effect=FakeProc):
                merge_packs_locally(
                    p1,
                    p2,
                    out,
                    on_progress=progress_events.append,
                    on_stage=stage_events.append,
                )

            self.assertEqual(progress_events, [5.0, 82.0, 100.0])
            self.assertEqual(stage_events, ["opening", "writing_vpk", "done"])


if __name__ == "__main__":
    unittest.main()
