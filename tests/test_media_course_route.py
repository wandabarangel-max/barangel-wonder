import re
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class MediaCourseRouteTests(unittest.TestCase):
    def test_wonder_tv_wrapper_forwards_media_course_deep_link(self):
        tv = (ROOT / "wonder-media-tv.js").read_text(encoding="utf-8")
        self.assertIn("function showArchive(sub)", tv)
        self.assertIn("previous.show(sub)", tv)
        self.assertIn("show(sub)", tv)
        self.assertIn("showArchive(sub)", tv)

    def test_home_course_pathways_shortcut_targets_course_route(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn("['university', 'cap', 'University'", app)
        self.assertIn("['tube', 'film', 'Tube'", app)
        self.assertIn('id="home-feed"', app)
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("if(sub==='courses')showTab", media)

    def test_media_tv_asset_and_pwa_cache_refresh(self):
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        sw = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertRegex(index, r"wonder-media-tv\.js\?v=\d+")
        self.assertGreaterEqual(int(re.search(r"const VERSION = 'bw-v(\d+)';", sw).group(1)), 136)


if __name__ == "__main__":
    unittest.main()
