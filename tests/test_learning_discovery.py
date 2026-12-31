from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


class LearningDiscoveryTests(unittest.TestCase):
    def test_tube_is_a_primary_bottom_navigation_destination(self):
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('data-v="tube"', index)
        self.assertIn('>Tube</button>', index)

    def test_home_is_a_compact_cinematic_learning_dashboard(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        for marker in (
            'class="ba-cinema-home"',
            'class="ba-home-launch"',
            "['tube', 'film', 'Tube'",
            "['studio', 'image', 'Studio'",
            "['university', 'cap', 'University'",
            "['technology', 'settings', 'Engineering'",
            'id="home-feed"',
            'id="ba-home-live-media"',
            'WONDER_MEDIA_TV.search',
            'data-go="codelab"',
            'data-go="games"',
            'data-go="agents"',
        ):
            with self.subTest(marker=marker):
                self.assertIn(marker, app)
        self.assertNotIn("LEARNING QUICK ACCESS", app)
        self.assertNotIn("Chat With Wonder AI", app)

    def test_home_styles_and_tube_default_to_visual_learning_feed(self):
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        css = (ROOT / "barangel-cinematic-home.css").read_text(encoding="utf-8")
        tv = (ROOT / "wonder-media-tv.js").read_text(encoding="utf-8")
        self.assertIn("barangel-cinematic-home.css?v=1", index)
        self.assertIn("prefers-reduced-motion", css)
        self.assertIn("tab('shorts');", tv)

    def test_ai_academy_has_a_dedicated_structured_track(self):
        university = (ROOT / "university.js").read_text(encoding="utf-8")
        self.assertIn("ArtificialIntelligence: [", university)
        for topic in (
            "Python programming for AI and automation",
            "Mathematics for machine learning",
            "Neural networks and deep learning",
            "Computer vision and image understanding",
            "Natural language processing and language models",
            "AI agents, tools and multi-step workflows",
            "Deploying efficient AI on cloud and low-resource devices",
        ):
            with self.subTest(topic=topic):
                self.assertIn(topic, university)
        self.assertIn("function home(sub)", university)
        self.assertIn("show(TRACKS[sub] ? sub : 'Engineer')", university)
        self.assertIn("id=\"u-ai-academy\"", university)

    def test_ai_course_track_has_its_own_visual_palette(self):
        visual = (ROOT / "university-course-visual-media.js").read_text(encoding="utf-8")
        self.assertIn("ArtificialIntelligence:['#b9a4ff','#29204e']", visual)

    def test_pwa_cache_version_is_bumped_for_updated_assets(self):
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertGreaterEqual(int(re.search(r"const VERSION = 'bw-v(\d+)';", worker).group(1)), 136)


if __name__ == "__main__":
    unittest.main()
