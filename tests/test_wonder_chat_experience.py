from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class WonderChatExperienceTests(unittest.TestCase):
    def test_chat_history_is_searchable_and_keeps_existing_thread_actions(self):
        source = (ROOT / "chat.js").read_text(encoding="utf-8")
        self.assertIn('id="t-search"', source)
        self.assertIn('class="list chat-history-list"', source)
        self.assertIn("data-t=", source)
        self.assertIn("await useThread(newThread().id)", source)
        self.assertIn("Delete current chat", source)

    def test_fullscreen_chat_uses_full_viewport_and_hides_site_navigation(self):
        source = (ROOT / "wonder-chat-immersive-r2.css").read_text(encoding="utf-8")
        self.assertIn("body.wonder-expanded #nav{display:none!important}", source)
        self.assertIn("inset:0!important", source)
        self.assertIn("height:100dvh!important", source)
        self.assertIn("body.wonder-expanded .chat-history-overlay", source)

    def test_existing_chat_capabilities_remain_wired(self):
        source = (ROOT / "chat.js").read_text(encoding="utf-8")
        for feature in ("BW.gen.image", "BW.gen.video", "startRec", "addFiles", "BW.apiStream", "BW.db.put"):
            with self.subTest(feature=feature):
                self.assertIn(feature, source)

    def test_fullscreen_styles_are_loaded_with_cache_busting(self):
        source = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("wonder-chat-immersive-r2.css?v=2", source)


if __name__ == "__main__":
    unittest.main()
