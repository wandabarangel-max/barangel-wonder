import unittest
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import agent_engine
import barangel_core
import source_engine
import wonder_resource_engine as resource_engine
from unittest.mock import patch


class BarAngelCoreTests(unittest.TestCase):
    def test_personality_contract_contains_barangel_identity(self):
        text = barangel_core.personality_contract()
        self.assertIn("barAngel", text)
        self.assertIn("SHAMAYIM", text)
        self.assertIn("Development method", text)
        self.assertIn("barAngel the King", text)
        self.assertIn("Stewardship", text)

    def test_project_index_has_truth_status(self):
        index = barangel_core.project_status_index()
        self.assertIsInstance(index, list)
        self.assertTrue(index)
        self.assertIn("status", index[0])

    def test_built_in_agents_are_defined(self):
        ids = {item["id"] for item in agent_engine.BUILT_INS}
        self.assertIn("ba-chief-architect", ids)
        self.assertIn("ba-model-lab", ids)
        self.assertIn("ba-quality-reviewer", ids)
        self.assertIn("ba-kingdom-architect", ids)

    @patch.object(resource_engine, "web_search", return_value=[])
    def test_video_platform_fallbacks_use_their_own_search_urls(self, _search):
        vimeo = resource_engine.site_search("machine design", "vimeo.com", "vimeo", platform="vimeo")
        daily = resource_engine.site_search("engine repair", "dailymotion.com/video", "dailymotion", platform="dailymotion")
        instagram = resource_engine.site_search("welding practice", "instagram.com", "instagram", platform="instagram")
        self.assertTrue(vimeo[0]["url"].startswith("https://vimeo.com/search?"))
        self.assertTrue(daily[0]["url"].startswith("https://www.dailymotion.com/search/"))
        self.assertTrue(instagram[0]["url"].startswith("https://www.instagram.com/"))
        self.assertEqual(vimeo[0]["kind"], "source_search")
        self.assertEqual(daily[0]["kind"], "source_search")

    def test_dailymotion_public_catalogue_returns_playable_video_records(self):
        class Response:
            def json(self):
                return {"list": [{"id": "x123abc", "title": "Hydraulic pump repair lesson",
                                  "description": "Practical maintenance demonstration",
                                  "url": "https://www.dailymotion.com/video/x123abc",
                                  "thumbnail_720_url": "https://example.org/thumb.jpg"}]}
        with patch.object(resource_engine, "_get", return_value=Response()):
            rows = resource_engine.dailymotion("hydraulic pump repair")
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["kind"], "video")
        self.assertEqual(rows[0]["embed_url"], "https://www.dailymotion.com/embed/video/x123abc")

    @patch.object(resource_engine, "_get", side_effect=RuntimeError("offline"))
    def test_peertube_has_a_federated_search_fallback(self, _get):
        rows = resource_engine.peertube("hydraulic pump repair")
        self.assertTrue(rows)
        self.assertIn("peertube.tv/search?search=", rows[0]["url"])
        self.assertEqual(rows[0]["kind"], "source_search")

    def test_source_normalisation_does_not_invent_license_or_date(self):
        row = source_engine.normalise({"title": "Test", "url": "https://example.org/a"})
        self.assertEqual(row["title"], "Test")
        self.assertEqual(row["source"], "example.org")
        self.assertIsNone(row["licence"])
        self.assertIsNone(row["published_at"])
        self.assertTrue(row["retrieved_at"])


if __name__ == "__main__":
    unittest.main()
