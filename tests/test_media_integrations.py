import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class MediaIntegrationSurfaceTests(unittest.TestCase):
    def test_telegram_backend_is_registered_and_dependency_is_declared(self):
        app = (ROOT / "app.py").read_text(encoding="utf-8")
        module = (ROOT / "telegram_media.py").read_text(encoding="utf-8")
        requirements = (ROOT / "requirements.txt").read_text(encoding="utf-8")
        self.assertIn("app.register_blueprint(telegram_media.bp)", app)
        self.assertIn("TELEGRAM_PUBLIC_CHANNELS", module)
        self.assertIn("client.iter_messages", module)
        self.assertIn("client.download_media", module)
        self.assertIn("CRON_SECRET", (ROOT / "agent_control.py").read_text(encoding="utf-8"))
        self.assertIn("telethon>=1.37", requirements)

    def test_media_tabs_include_telegram_and_ai_tv(self):
        source = (ROOT / "wonder-media-tv.js").read_text(encoding="utf-8")
        self.assertIn('data-wm-tab="telegram"', source)
        self.assertIn('data-wm-tab="ai-tv"', source)
        self.assertIn("/api/media/telegram/search", source)
        self.assertIn("/api/video", source)
        self.assertIn("/api/image", source)
        self.assertIn("data-ai-image", source)
        self.assertIn("wm-ai-paid", source)
        self.assertIn("wm-ai-quality", source)
        self.assertIn("Discover AI Reels", source)
        self.assertIn("searchAIReels(panel)", source)
        self.assertIn("Download video", source)

    def test_social_feed_has_embed_and_scroll_snap_support(self):
        source = (ROOT / "wonder-media-tv.js").read_text(encoding="utf-8")
        css = (ROOT / "wonder-ai-tv.css").read_text(encoding="utf-8")
        self.assertIn("wm-social-feed", source)
        self.assertIn("videoEmbed(x)", source)
        self.assertIn("scroll-snap-type:y mandatory", css)

    def test_social_and_ai_reels_external_urls_are_validated_before_render(self):
        source = (ROOT / "wonder-media-tv.js").read_text(encoding="utf-8")
        self.assertIn("sourceUrl=safe(x.url)", source)
        self.assertIn("url:safe(x.url)", source)
        self.assertIn("if(!sourceUrl)return ''", source)

    def test_new_stylesheet_is_loaded_and_cached(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("wonder-ai-tv.css", html)
        self.assertIn("./wonder-ai-tv.css", worker)


if __name__ == "__main__":
    unittest.main()
