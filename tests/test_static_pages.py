import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class StaticPageTests(unittest.TestCase):
    def test_no_literal_newline_between_tags(self):
        self.assertNotIn(">\\n<", (ROOT / "index.html").read_text(encoding="utf-8"))

    def test_admin_icons_exist(self):
        html = (ROOT / "admin.html").read_text(encoding="utf-8")
        for path in re.findall(r'<link rel="icon"[^>]*href="([^"?]+)', html):
            self.assertTrue((ROOT / path).exists(), path)
