import unittest
from pathlib import Path
from unittest.mock import patch

from tests._helpers import ensure_optional_stubs

ensure_optional_stubs()

from utils.helpers import find_by_key, get_uuid_file, human_readable_size, open_folder


class HelpersUnitTests(unittest.TestCase):
    def test_find_by_key_found_and_missing(self):
        items = [{"id": "1", "name": "A"}, {"id": "2", "name": "B"}]
        self.assertEqual(find_by_key(items, "id", "2"), {"id": "2", "name": "B"})
        self.assertIsNone(find_by_key(items, "id", "999"))

    def test_get_uuid_file_is_deterministic_uuid5(self):
        first = get_uuid_file(42)
        second = get_uuid_file("42")
        self.assertEqual(first, second)
        self.assertNotEqual(first, get_uuid_file("43"))

    def test_human_readable_size_formatting_and_validation(self):
        self.assertEqual(human_readable_size(0), "0.00 B")
        self.assertEqual(human_readable_size(500), "500.00 B")
        self.assertEqual(human_readable_size(1500), "1.50 KB")
        self.assertEqual(human_readable_size(2_500_000), "2.50 MB")
        self.assertEqual(human_readable_size(3_250_000_000), "3.25 GB")
        with self.assertRaises(ValueError):
            human_readable_size(-1)

    def test_open_folder_dispatches_per_platform(self):
        target = Path("/tmp/test-dir")
        for system_name, expected_cmd in [
            ("Windows", ["explorer", str(target)]),
            ("Darwin", ["open", str(target)]),
            ("Linux", ["xdg-open", str(target)]),
        ]:
            with patch("utils.helpers.platform.system", return_value=system_name), patch(
                "utils.helpers.subprocess.Popen"
            ) as mock_popen:
                open_folder(target)
                mock_popen.assert_called_once_with(expected_cmd)


if __name__ == "__main__":
    unittest.main()
