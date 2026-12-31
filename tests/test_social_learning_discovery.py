import unittest
from unittest.mock import patch

import wonder_resource_engine as engine


class SocialLearningDiscoveryTests(unittest.TestCase):
    def test_public_telegram_post_gets_official_embed_url(self):
        with patch.object(engine, "web_search", return_value=[{
            "source": "duckduckgo",
            "title": "Engineering lesson",
            "url": "https://t.me/s/engineering_lessons/123",
            "snippet": "Public engineering tutorial",
            "kind": "web",
        }]):
            rows = engine.telegram("engineering lesson", 3)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["kind"], "social")
        self.assertEqual(rows[0]["platform"], "telegram")
        self.assertEqual(rows[0]["embed_url"],
                         "https://t.me/engineering_lessons/123?embed=1&mode=tme")

    def test_social_sources_are_registered(self):
        self.assertIn("social", engine.SOURCES)
        self.assertIn("telegram", engine.SOURCES)
        self.assertIn("instagram", engine.SOURCES)
        self.assertIn("tiktok", engine.SOURCES)

    def test_tiktok_and_instagram_results_receive_official_embeds(self):
        examples = [
            ("instagram", "https://www.instagram.com/reel/ABC123/"),
            ("tiktok", "https://www.tiktok.com/@maker/video/123456789"),
        ]
        for platform, url in examples:
            with self.subTest(platform=platform), patch.object(engine, "web_search", return_value=[{
                "source": "duckduckgo", "title": "Engineering tutorial",
                "url": url, "snippet": "Educational engineering tutorial", "kind": "web"
            }]):
                rows = engine.site_search("engineering tutorial", platform + ".com",
                                          platform, 2, platform=platform)
                self.assertEqual(rows[0]["kind"], "social")
                self.assertTrue(rows[0].get("embed_url"))


if __name__ == "__main__":
    unittest.main()
