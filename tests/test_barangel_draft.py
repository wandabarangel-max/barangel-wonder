import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import barangel_draft


class BarAngelDraftTests(unittest.TestCase):
    def test_forge_exposes_the_draft_workbench_and_api(self):
        root = Path(__file__).resolve().parents[1]
        forge = (root / "barangel-integrated-forge.js").read_text(encoding="utf-8")
        app = (root / "app.py").read_text(encoding="utf-8")
        self.assertIn('data-tab="draft"', forge)
        self.assertIn("baf-draft-run", forge)
        self.assertIn("renderDraftLocal", forge)
        self.assertIn("Rendered locally", forge)
        self.assertIn("/api/forge/draft/run", app)


    def test_draws_basic_plate_and_holes_to_svg(self):
        source = '''
drawing "Mounting plate"
units mm
layer outline
rect plate 0 0 120 80
layer holes
circle hole_a 20 20 5
circle hole_b 100 20 5
dimension width 0 0 120 0
'''
        result = barangel_draft.run(source)
        self.assertTrue(result["ok"])
        self.assertEqual(result["units"], "mm")
        self.assertEqual(result["title"], "Mounting plate")
        self.assertEqual(len(result["geometry"]), 4)
        self.assertIn("<rect", result["svg"])
        self.assertIn("<circle", result["svg"])
        self.assertIn("120 mm", result["svg"])

    def test_text_is_escaped_in_svg(self):
        result = barangel_draft.run('text title 0 0 "<script>alert(1)</script>"')
        self.assertNotIn("<script>", result["svg"])
        self.assertIn("&lt;script&gt;", result["svg"])

    def test_rejects_unknown_commands(self):
        with self.assertRaisesRegex(barangel_draft.DraftError, "unsupported command"):
            barangel_draft.run("shell echo unsafe")

    def test_rejects_invalid_units_and_negative_size(self):
        with self.assertRaisesRegex(barangel_draft.DraftError, "units must be"):
            barangel_draft.run("units pixels\nrect body 0 0 20 10")
        with self.assertRaisesRegex(barangel_draft.DraftError, "must be positive"):
            barangel_draft.run("rect body 0 0 -20 10")

    def test_source_and_geometry_limits(self):
        with self.assertRaisesRegex(barangel_draft.DraftError, "20 KB"):
            barangel_draft.run("#" + "x" * 20001)
        with self.assertRaisesRegex(barangel_draft.DraftError, "coordinate"):
            barangel_draft.run("line axis 0 0 9999999 0")


if __name__ == "__main__":
    unittest.main()
