"""Regression tests for expanded canon courses, video collection and browser agents."""
import re
from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]


class CanonMediaExpansionTests(unittest.TestCase):
    def test_course_atlas_has_ordered_paths_and_1000_video_target(self):
        data = json.loads((ROOT / "data/barangel_course_catalog.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(data["courses"]), 20)
        self.assertEqual(data["video_target"], 1000)
        self.assertGreaterEqual(sum(len(c["modules"]) for c in data["courses"]), 100)
        self.assertTrue(all(c["modules"] == sorted(c["modules"], key=lambda m: m["order"]) for c in data["courses"]))

    def test_course_atlas_covers_canon_disciplines(self):
        data = json.loads((ROOT / "data/barangel_course_catalog.json").read_text(encoding="utf-8"))
        categories = {c["category"] for c in data["courses"]}
        self.assertTrue({"Mechanical Engineering", "Craft & Manufacturing", "AI & Computing", "Mechatronics & Robotics", "Energy Systems"}.issubset(categories))

    def test_old_video_discovery_cache_is_merged_not_deleted(self):
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("ba_media_discovery_cache_v4", media)
        self.assertIn("ba_media_discovery_cache_v5", media)
        self.assertIn("const prior=[...(Array.isArray(legacy)?legacy:[])", media)
        self.assertIn("slice(0,1200)", media)
        self.assertIn("1,000+", media)
        self.assertIn("ba_media_discovery_cache_v3", media)
        self.assertIn("First paint from every legacy cache", media)
        self.assertIn("data-ba-media-tab=\"articles\"", media)
        self.assertIn("WONDER READER", media)
        self.assertIn("Playable engineering & technology lessons", media)
        self.assertIn("ba-articles-featured", media)
        self.assertIn("Featured reading", media)
        self.assertIn("OpenStax University Physics, Volume 1", media)
        self.assertIn('data-ba-media-go="workshops"', media)
        self.assertIn('data-ba-media-go="worlds"', media)
        self.assertIn("flex-wrap:nowrap", (ROOT / "barangel-media-network.css").read_text(encoding="utf-8"))

    def test_video_library_has_format_filters_and_course_tab(self):
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        for item in ("Full course lectures", "Practical workshop", "Step-by-step tutorials", "Documentaries", "Animated courses", "Self-tutor lessons", "Build projects"):
            self.assertIn(item, media)
        self.assertIn('data-ba-media-tab="courses"', media)
        self.assertIn("data-ba-course-video", media)

    def test_free_learning_sources_are_added_to_approved_browser_catalogue(self):
        channels = json.loads((ROOT / "data/barangel_channels.json").read_text(encoding="utf-8"))
        ids = {x["id"] for x in channels}
        self.assertTrue({"mit-robotics-course", "nptel-robotics-course", "nptel-manufacturing-processes", "harvard-cs50-ai", "fastai-course"}.issubset(ids))
        self.assertTrue(all(x.get("approved") is True for x in channels))

    def test_browser_has_resource_course_and_video_agents(self):
        library = (ROOT / "barangel-library.js").read_text(encoding="utf-8")
        for agent in ("resource-scout", "course-tutor", "video-scout"):
            self.assertIn('data-browser-agent="' + agent + '"', library)
        self.assertIn("WONDER_MEDIA_TV.runAgent('resource-scout'", library)
        self.assertIn("Wonder Browser Course Self-Tutor", library)

    def test_pwa_caches_the_new_course_atlas_and_refreshes_assets(self):
        sw = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("'./data/barangel_course_catalog.json'", sw)
        self.assertGreaterEqual(int(re.search(r"const VERSION = 'bw-v(\d+)';", sw).group(1)), 136)
        self.assertIn("barangel-media-network.js?v=30", index)
        self.assertRegex(index, r"barangel-library\.js\?v=([7-9]|\d\d+)")
        self.assertIn("app.js?v=13", index)


    def test_reading_room_covers_african_knowledge_and_opens_inside_wonder(self):
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("African Digital Library", media)
        self.assertIn("African Industrial Design Practice: Ubuntu Perspectives", media)
        self.assertIn("data-ba-media-open-site", media)
        self.assertIn("uniqueBooks", media)
        self.assertIn("Research libraries", media)
        self.assertIn("African philosophy", media)

    def test_media_hub_and_content_scripts_keep_their_existing_routes(self):
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        tv = (ROOT / "wonder-media-tv.js").read_text(encoding="utf-8")
        content = (ROOT / "barangel-content.js").read_text(encoding="utf-8")
        self.assertIn("BW.views.mediahub =", media)
        self.assertIn("const previous = BW.views.mediahub", tv)
        self.assertIn("data-ba-open-wonder-tv", tv)
        self.assertIn("BW.views.channels=", content)

if __name__ == "__main__":
    unittest.main()
