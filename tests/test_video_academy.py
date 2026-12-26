import json
import re
import unittest
from pathlib import Path
from unittest import mock

import wonder_resource_engine as engine

ROOT = Path(__file__).resolve().parents[1]


class VideoAcademyTests(unittest.TestCase):
    def test_catalogue_is_unique_and_valid(self):
        data = json.loads((ROOT / "data/academy.json").read_text(encoding="utf-8"))
        lists = [c["list"] for t in data["tracks"] for c in t["courses"]]
        self.assertEqual(len(lists), len(set(lists)))
        for item in lists:
            self.assertRegex(item, r"^PL[\w-]+$")
        for track in data["tracks"]:
            self.assertTrue((ROOT / "assets/practical" / (track["art"] + ".svg")).is_file())
        ids = {t["id"] for t in data["tracks"]}
        self.assertTrue(all(b["track"] in ids and b["url"].startswith("https://") for b in data["books"]))

    def test_academy_is_wired_into_the_app(self):
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('id="v-academy"', index)
        self.assertIn("barangel-academy.js", index)
        self.assertIn("BW.views.academy", (ROOT / "barangel-academy.js").read_text(encoding="utf-8"))

    def test_web_search_is_not_empty_when_engines_refuse(self):
        rows = [{"url": "https://en.wikipedia.org/wiki/Welding", "title": "Welding", "source": "wikipedia"}]
        with mock.patch.object(engine, "_searxng", return_value=[]), \
             mock.patch.object(engine, "_brave", return_value=[]), \
             mock.patch.object(engine, "_ddg_html", side_effect=RuntimeError("blocked")), \
             mock.patch.object(engine, "wikipedia", return_value=rows):
            self.assertEqual(engine.web_search("welding")[0]["url"], rows[0]["url"])


if __name__ == "__main__":
    unittest.main()
