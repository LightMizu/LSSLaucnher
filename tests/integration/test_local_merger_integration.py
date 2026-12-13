import threading
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from tests._helpers import (
    build_multichunk_vpk_v2,
    build_synthetic_rerl_resource,
    build_vpk_v2,
    ensure_optional_stubs,
    read_and_verify_vpk_v2,
)

ensure_optional_stubs()

from utils.pack_merger import PackMergerError, merge_packs_locally


class LocalPackMergerIntegrationTests(unittest.TestCase):
    def test_python_invokes_real_go_binary_with_multichunk_vanilla_and_rerl(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            dota_dir = base / "dota 2 beta"
            vanilla_vpk = dota_dir / "game" / "dota" / "pak01_dir.vpk"

            vanilla_items = b'''"items_game"
{
\t"items"
\t{
\t\t"101"
\t\t{
\t\t\t"name" "Default Invoker Hair"
\t\t\t"used_by_heroes" { "npc_dota_hero_invoker" "1" }
\t\t\t"model_player" "models/heroes/invoker/default_hair.vmdl"
\t\t}
\t\t"202"
\t\t{
\t\t\t"name" "Default Rubick Staff"
\t\t\t"used_by_heroes" { "npc_dota_hero_rubick" "1" }
\t\t\t"model_player" "models/heroes/rubick/default_staff.vmdl"
\t\t}
\t}
}
'''
            p1_items = b'''"items_game"{
\t"items"{
\t\t"101"{
\t\t\t"name" "P1 Dark Artistry Hair"
\t\t\t"used_by_heroes" { "npc_dota_hero_invoker" "1" }
\t\t\t"model_player" "models/heroes/invoker/p1_hair.vmdl"
\t\t}
\t\t"202"{
\t\t\t"name" "Default Rubick Staff"
\t\t\t"used_by_heroes" { "npc_dota_hero_rubick" "1" }
\t\t\t"model_player" "models/heroes/rubick/default_staff.vmdl"
\t\t}
\t}
}
'''
            p2_items = b'''"items_game"{
\t"items"{
\t\t"101"{
\t\t\t"name" "P2 Conflicting Invoker Hair"
\t\t\t"used_by_heroes" { "npc_dota_hero_invoker" "1" }
\t\t\t"model_player" "models/heroes/invoker/p2_hair.vmdl"
\t\t}
\t\t"202"{
\t\t\t"name" "P2 Arcana Rubick Staff"
\t\t\t"used_by_heroes" { "npc_dota_hero_rubick" "1" }
\t\t\t"model_player" "models/heroes/rubick/p2_staff.vmdl"
\t\t}
\t}
}
'''

            build_multichunk_vpk_v2(
                vanilla_vpk, {"scripts/items/items_game.txt": vanilla_items}
            )

            p1_vpk = build_vpk_v2(
                base / "p1.vpk",
                {
                    "scripts/items/items_game.txt": p1_items,
                    "models/heroes/invoker/p1_hair.vmdl_c": b"p1-invoker-hair",
                },
            )
            # p2 Rubick model references a material via RERL, which references a texture via RERL!
            rubick_model = build_synthetic_rerl_resource(
                ["materials/custom_pack2/rubick_staff.vmat"]
            )
            rubick_mat = build_synthetic_rerl_resource(
                ["materials/custom_pack2/rubick_staff_color.vtex"]
            )
            p2_vpk = build_vpk_v2(
                base / "p2.vpk",
                {
                    "scripts/items/items_game.txt": p2_items,
                    "models/heroes/invoker/p2_hair.vmdl_c": b"p2-invoker-blocked",
                    "models/heroes/rubick/p2_staff.vmdl_c": rubick_model,
                    "materials/custom_pack2/rubick_staff.vmat_c": rubick_mat,
                    "materials/custom_pack2/rubick_staff_color.vtex_c": b"rubick-tex-bytes",
                },
            )

            out_vpk = base / "merged_output.vpk"
            progress_values: list[float] = []

            result = merge_packs_locally(
                main_pack_path=p1_vpk,
                sub_pack_path=p2_vpk,
                output_path=out_vpk,
                dota_path=dota_dir,
                on_progress=progress_values.append,
            )

            self.assertEqual(result, out_vpk)
            self.assertIn(100.0, progress_values)
            self.assertTrue(len(progress_values) >= 2)

            entries = read_and_verify_vpk_v2(out_vpk)
            self.assertEqual(
                entries["models/heroes/invoker/p1_hair.vmdl_c"], b"p1-invoker-hair"
            )
            self.assertNotIn("models/heroes/invoker/p2_hair.vmdl_c", entries)
            self.assertEqual(entries["models/heroes/rubick/p2_staff.vmdl_c"], rubick_model)
            self.assertEqual(
                entries["materials/custom_pack2/rubick_staff.vmat_c"], rubick_mat
            )
            self.assertEqual(
                entries["materials/custom_pack2/rubick_staff_color.vtex_c"],
                b"rubick-tex-bytes",
            )

            merged_items = entries["scripts/items/items_game.txt"].decode("utf-8")
            self.assertIn("P1 Dark Artistry Hair", merged_items)
            self.assertNotIn("P2 Conflicting Invoker Hair", merged_items)
            self.assertIn("P2 Arcana Rubick Staff", merged_items)

    def test_real_go_binary_reports_error_on_corrupted_vpk(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            bad_p1 = base / "bad.vpk"
            bad_p1.write_bytes(b"NOT_A_VPK_ARCHIVE_AT_ALL")
            good_p2 = build_vpk_v2(base / "p2.vpk", {"readme.txt": b"hi"})
            out_vpk = base / "out.vpk"

            with self.assertRaises(PackMergerError) as ctx:
                merge_packs_locally(bad_p1, good_p2, out_vpk)

            self.assertIn("unsupported VPK signature", str(ctx.exception))
            self.assertFalse(out_vpk.exists())

    def test_real_go_binary_cancellation_cleans_up_output(self):
        with TemporaryDirectory() as temp_dir:
            base = Path(temp_dir)
            p1 = build_vpk_v2(base / "p1.vpk", {"a.txt": b"1"})
            p2 = build_vpk_v2(base / "p2.vpk", {"b.txt": b"2"})
            out_vpk = base / "cancelled.vpk"

            stop_event = threading.Event()
            stop_event.set()

            with self.assertRaises(PackMergerError) as ctx:
                merge_packs_locally(p1, p2, out_vpk, stop_event=stop_event)

            self.assertEqual(str(ctx.exception), "cancelled")
            self.assertFalse(out_vpk.exists())


if __name__ == "__main__":
    unittest.main()
