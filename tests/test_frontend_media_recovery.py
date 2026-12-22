"""Regression checks for the browser media routes and offline catalogue loading."""
from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]


class FrontendMediaRecoveryTests(unittest.TestCase):
    def test_media_hub_registers_its_own_route(self):
        source = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("BW.views.mediahub =", source)
        self.assertIn("build(root)", source)
        self.assertIn("data-ba-media-tab=\"channels\"", source)

    def test_connect_module_does_not_replace_canonical_data_loader(self):
        source = (ROOT / "hub.js").read_text(encoding="utf-8")
        self.assertNotIn("BW.data = async", source)
        self.assertNotIn("onrender.com", source)
        self.assertIn("barangel-wonder.vercel.app", source)

    def test_offline_data_cache_ignores_version_query_string(self):
        source = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("caches.match(request, { ignoreSearch: true })", source)
        self.assertIn("'./data/feed.json'", source)
        self.assertIn("'./data/site.json'", source)

    def test_learning_catalogue_is_populated_and_cached_offline(self):
        rows = json.loads((ROOT / "data/learning_resources.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(rows), 20)
        ids = {row["id"] for row in rows}
        self.assertTrue({"mit-ocw", "openlearn-engineering", "nptel", "freecad", "pyodide", "openfoam"}.issubset(ids))
        sw = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("'./data/learning_resources.json'", sw)

    def test_media_hub_uses_inline_video_and_embedded_site_viewers(self):
        source = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("playInline(", source)
        self.assertIn("youtube-nocookie.com/embed/", source)
        self.assertIn("openEmbeddedSite(", source)
        self.assertIn("data-ba-media-open-site", source)
        self.assertIn("data-ba-media-refresh", source)

    def test_loveworld_channels_remain_in_approved_catalogue(self):
        rows = json.loads((ROOT / "data/barangel_channels.json").read_text(encoding="utf-8"))
        ids = {row["id"] for row in rows if row.get("approved") is True}
        self.assertTrue({"lw-nation-tv", "cloveworld-live", "hello-loveworld", "ceflix"}.issubset(ids))

    def test_unified_media_player_browser_and_visual_fallbacks_are_loaded(self):
        source = (ROOT / "wonder-media-experience.js").read_text(encoding="utf-8")
        page = (ROOT / "index.html").read_text(encoding="utf-8")
        sw = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("BW.universalPlayer", source)
        self.assertIn("BW.browser.open", source)
        self.assertIn("youtube-nocookie.com/embed/", source)
        self.assertIn("player.vimeo.com/video/", source)
        self.assertIn("dailymotion.com/embed/video/", source)
        self.assertIn("/videos/embed/", source)
        self.assertIn("archive.org/embed/", source)
        self.assertIn("wme-generated-poster", source)
        self.assertIn("wme-course-label", source)
        self.assertIn("wonder-media-experience.js", page)
        self.assertIn("wonder-media-experience.css", page)
        self.assertIn("wonder-media-experience.js", sw)
        self.assertIn("wonder-media-experience.css", sw)


if __name__ == "__main__":
    unittest.main()
