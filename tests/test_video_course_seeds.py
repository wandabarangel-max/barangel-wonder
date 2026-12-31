"""Tests for real video-course seed records and embedded playback actions."""
import re
from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]


class VideoCourseSeedTests(unittest.TestCase):
    def test_learning_library_contains_curated_video_course_seeds(self):
        rows = json.loads((ROOT / "data/learning_resources.json").read_text(encoding="utf-8"))
        ids = {x["id"] for x in rows}
        self.assertTrue({
            "fcc-python-engineering-video",
            "fcc-ml-python-video",
            "mit-robotics-video-course",
            "mit-eecs-video-course",
            "nptel-robotics-video-series",
            "nptel-mechatronics-video-series",
            "nptel-manufacturing-video-series",
        }.issubset(ids))

    def test_direct_youtube_course_seeds_have_valid_ids_and_thumbnails(self):
        rows = json.loads((ROOT / "data/learning_resources.json").read_text(encoding="utf-8"))
        videos = [x for x in rows if x.get("videoId")]
        self.assertGreaterEqual(len(videos), 7)
        for item in videos:
            self.assertRegex(item["videoId"], r"^[A-Za-z0-9_-]{11}$")
            self.assertIn(item["videoId"], item["url"])
            self.assertTrue(item.get("thumb", "").startswith("https://i.ytimg.com/"))

    def test_learning_cards_offer_inline_video_playback(self):
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("data-ba-media-play=", media)
        self.assertIn("x.videoId&&", media)
        self.assertIn("Play inside Wonder", media)
        self.assertIn("ba-media-curated-videos", media)
        self.assertIn("Playable engineering & technology lessons", media)

    def test_pwa_assets_are_refreshed_for_seeded_video_cards(self):
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("barangel-media-network.js?v=29", index)
        self.assertGreaterEqual(int(re.search(r"const VERSION = 'bw-v(\d+)';", worker).group(1)), 136)


if __name__ == "__main__":
    unittest.main()
