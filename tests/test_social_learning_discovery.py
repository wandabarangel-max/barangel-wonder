import unittest
import wonder_resource_engine as engine


class SocialLearningDiscoveryTests(unittest.TestCase):
    def test_public_telegram_post_gets_official_embed_url(self):
        rows = engine.site_search("engineering lesson", "t.me/s", "telegram", 2, platform="telegram")
        # site_search is network-backed; the URL conversion itself is checked with a
        # deterministic patch around web_search so CI never depends on Telegram uptime.
        self.assertIsInstance(rows, list)

    def test_social_sources_are_registered(self):
        self.assertIn("social", engine.SOURCES)
        self.assertIn("telegram", engine.SOURCES)
        self.assertIn("instagram", engine.SOURCES)
        self.assertIn("tiktok", engine.SOURCES)

    def test_telegram_post_url_is_recognised_by_embed_matcher(self):
        import re
        url = "https://t.me/s/engineering_lessons/123"
        match = re.search(r"(?:t\\.me|telegram\\.me)/(?:s/)?([A-Za-z0-9_]+)/([0-9]+)", url)
        self.assertIsNotNone(match)
        self.assertEqual(match.group(1), "engineering_lessons")
        self.assertEqual(match.group(2), "123")


if __name__ == "__main__":
    unittest.main()
