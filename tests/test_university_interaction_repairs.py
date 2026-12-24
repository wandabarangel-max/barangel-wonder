from pathlib import Path
import json
import unittest


ROOT = Path(__file__).resolve().parents[1]


class UniversityInteractionRepairTests(unittest.TestCase):
    def read(self, name):
        return (ROOT / name).read_text(encoding="utf-8")

    def test_pwa_cache_and_changed_asset_versions_are_bumped(self):
        index = self.read("index.html")
        worker = self.read("service-worker.js")
        self.assertRegex(worker, r"const VERSION = 'bw-v\d+';")
        self.assertIn("barangel-interface-restoration.css?v=2", index)
        self.assertRegex(index, r"university\.js\?v=\d+")
        self.assertIn("research-workspace.js?v=2", index)
        self.assertRegex(index, r"university-course-visual-media\.js\?v=\d+")
        self.assertIn("barangel-practical-university.js?v=2", index)

    def test_practical_university_launcher_has_no_unselected_course_reference(self):
        source = self.read("barangel-practical-university.js")
        launcher = source.split("function openPractical()", 1)[1].split("function tab(", 1)[0]
        self.assertIn("data-search-sim", launcher)
        self.assertNotIn("c.id", launcher)

    def test_practical_course_simulation_button_is_course_specific(self):
        source = self.read("barangel-practical-university.js")
        course = source.split("function showCourse(", 1)[1].split("function showBook(", 1)[0]
        self.assertIn('data-sim-course="\'+c.id+\'"', course)

    def test_lesson_progress_waits_for_a_successful_tutor_result(self):
        university = self.read("university.js")
        workspace = self.read("research-workspace.js")
        lesson = university.split("async function lesson(m)", 1)[1].split("async function flashcards()", 1)[0]
        self.assertIn("await BW.researchWorkspace.openBot", lesson)
        self.assertIn("if (!loaded)", lesson)
        self.assertIn("return Boolean(String(d.answer || '').trim() || refs.length)", workspace)
        self.assertIn("return false", workspace)

    def test_selected_university_track_is_set_before_course_cards_render(self):
        source = self.read("university.js")
        show = source.split("const show = t => {", 1)[1].split("show('Engineer')", 1)[0]
        self.assertLess(show.index("root.dataset.track = t"), show.index("$('#u-list', root).innerHTML"))

    def test_workspace_cover_normalizes_uppercase_faculty_badges(self):
        source = self.read("university-course-visual-media.js")
        self.assertIn("k.toUpperCase()===trackLabel.toUpperCase()", source)

    def test_course_video_player_allows_vimeo_and_dailymotion(self):
        source = self.read("university-course-visual-media.js")
        self.assertIn("player\\.vimeo\\.com\\/video\\/\\d+", source)
        self.assertIn("www\\.dailymotion\\.com\\/embed\\/video", source)

    def test_practical_video_cards_use_all_supported_thumbnail_fields(self):
        source = self.read("barangel-practical-university.js")
        self.assertIn("x.thumb||x.thumbnail||x.image_url", source)
        self.assertIn("thumb&&/^https:", source)

    def test_video_search_survives_an_unavailable_image_provider(self):
        source = self.read("barangel-practical-university.js")
        self.assertIn("&src=all',{timeout:90000}).catch", source)
        self.assertIn("&src=images',{timeout:90000}).catch", source)
        self.assertIn(".filter(x=>x&&/^https:", source)

    def test_practical_university_runs_full_resource_sweep_and_refreshes_active_tab(self):
        source = self.read("barangel-practical-university.js")
        self.assertIn("discover(TOPICS,root)", source)
        self.assertIn("current!=='Courses')tab(root,current)", source)

    def test_course_workspaces_load_or_search_course_resources_on_open(self):
        source = self.read("university-course-visual-media.js")
        self.assertIn("ba_course_media_cache_v1", source)
        self.assertIn("form.requestSubmit()", source)
        self.assertIn("Loaded ", source)

    def test_immersive_chat_overrides_conflicting_relative_layout(self):
        source = self.read("barangel-interface-restoration.css")
        self.assertIn("body.wonder-expanded #v-wonder.view.on", source)
        self.assertIn("position:fixed!important", source)


    def test_seeded_course_interceptor_strips_number_prefix_and_updates_progress(self):
        curriculum = self.read("university-curriculum.js")
        university = self.read("university.js")
        self.assertIn("replace(/^\\d+\\.\\s*/,'')", curriculum)
        self.assertIn("BW.university.markStartedByTitle(name,track)", curriculum)
        self.assertIn("markStartedByTitle(title, track)", university)
        self.assertIn("P.started[module.id] = P.started[module.id] || Date.now()", university)
        self.assertIn("save();", university)


    def test_ai_and_programming_schools_have_structured_course_data(self):
        university = self.read("university.js")
        catalog = json.loads((ROOT / "data/university_curriculum.json").read_text(encoding="utf-8"))
        self.assertIn("Programming: ['Programming Foundations and Computational Thinking'", university)
        self.assertIn("ArtificialIntelligence: [", university)
        self.assertGreaterEqual(len(catalog["courses"]), 22)
        for course in catalog["courses"]:
            with self.subTest(course=course["title"]):
                self.assertGreaterEqual(len(course.get("lessons", [])), 5)
                for lesson in course["lessons"]:
                    with self.subTest(lesson=lesson["title"]):
                        self.assertTrue(lesson.get("teach"))
                        self.assertTrue(lesson.get("example"))
                        self.assertTrue(lesson.get("project"))
                        self.assertTrue(lesson.get("assessment"))
        for title in ("AI from Scratch: Foundations of Artificial Intelligence", "Python for AI and Automation", "Rust Systems Programming", "Kotlin and Android Development"):
            with self.subTest(course=title):
                course = next((item for item in catalog["courses"] if item["title"] == title), None)
                self.assertIsNotNone(course)
                self.assertGreaterEqual(len(course.get("lessons", [])), 5)

    def test_university_course_cards_and_video_learning_studio_are_interactive(self):
        source = self.read("university.js")
        self.assertIn("function videoLearningLibrary(initialQuery = '')", source)
        self.assertIn("data-video-studio=", source)
        self.assertIn("u-video-studio", source)
        self.assertIn("ba-video-search", source)
        self.assertIn("ba-video-practical", source)
        self.assertIn("ba-video-course", source)


if __name__ == "__main__":
    unittest.main()
