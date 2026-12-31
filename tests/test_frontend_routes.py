import json
import re
import shutil
import subprocess
import unittest
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class FrontendRouteIntegrityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.script_paths = re.findall(r'<script[^>]+src="([^"]+)"', cls.html)
        cls.css_paths = [x.split("?", 1)[0] for x in re.findall(r'<link[^>]+href="([^"]+)"', cls.html) if x.split("?", 1)[0].endswith(".css")]
        cls.view_ids = set(re.findall(r'id="v-([a-z0-9_-]+)"', cls.html))
        cls.sources = []
        for path in cls.script_paths:
            clean = path.split("?", 1)[0]
            file = ROOT / clean
            if file.exists():
                cls.sources.append((clean, file.read_text(encoding="utf-8")))

    def test_every_view_has_a_registered_show_handler(self):
        source = "\n".join(text for _, text in self.sources)
        for view in sorted(self.view_ids):
            with self.subTest(view=view):
                self.assertRegex(source, re.escape("BW.views." + view) + r"\s*=")

    def test_every_local_script_and_stylesheet_exists(self):
        for path in self.script_paths + self.css_paths:
            clean = path.split("?", 1)[0]
            if clean.startswith(("http://", "https://")):
                continue
            with self.subTest(asset=clean):
                self.assertTrue((ROOT / clean).is_file(), f"Missing local asset: {clean}")

    def test_all_javascript_loaded_by_the_app_parses(self):
        node = shutil.which("node")
        if not node:
            self.skipTest("Node.js is not installed")
        for path, _ in self.sources:
            with self.subTest(script=path):
                result = subprocess.run([node, "--check", str(ROOT / path)], text=True, capture_output=True)
                self.assertEqual(result.returncode, 0, result.stderr)

    def test_primary_navigation_restores_explore_and_keeps_more_drawer(self):
        nav_html = self.html.split('<nav id="nav"', 1)[1].split("</nav>", 1)[0]
        self.assertIn('data-v="explore"', nav_html)
        self.assertNotIn('data-v="more"', nav_html)
        self.assertIn('id="ba-menu-button"', self.html)
        self.assertIn('id="v-worlds"', self.html)

    def test_all_navigation_destinations_have_pages(self):
        nav = (ROOT / "barangel-royal-navigation.js").read_text(encoding="utf-8")
        destinations = set(re.findall(r"\['([a-z0-9_-]+)'", nav))
        self.assertTrue(destinations)
        self.assertTrue(destinations.issubset(self.view_ids), f"Navigation destinations without page containers: {sorted(destinations - self.view_ids)}")

    def test_workshop_enterprise_and_account_pages_are_loaded(self):
        self.assertIn("barangel-operational-pages.js", [p.split("?", 1)[0] for p in self.script_paths])
        source = (ROOT / "barangel-operational-pages.js").read_text(encoding="utf-8")
        for view in ("workshops", "money", "account"):
            self.assertRegex(source, re.escape("BW.views." + view) + r"\s*=")

    def test_offline_shell_includes_new_operational_pages(self):
        sw = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("'./barangel-operational-pages.js'", sw)
        self.assertIn("'./barangel-operational-pages.css'", sw)
        self.assertIn("'./barangel-heavenly-royal.css'", sw)

    def test_learning_and_publishing_catalogues_are_not_empty(self):
        learning = json.loads((ROOT / "data/learning_resources.json").read_text(encoding="utf-8"))
        channels = json.loads((ROOT / "data/barangel_channels.json").read_text(encoding="utf-8"))
        articles = json.loads((ROOT / "data/barangel_articles.json").read_text(encoding="utf-8"))
        feed = json.loads((ROOT / "data/feed.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(learning), 20)
        self.assertGreaterEqual(len(channels), 20)
        self.assertGreaterEqual(len(articles), 3)
        self.assertGreaterEqual(len(feed), 3)
        self.assertTrue(all(x.get("approved") is True for x in channels))
        channel_ids = {x.get("id") for x in channels}
        self.assertTrue({"esa-web-tv", "esa-education-watch", "un-web-tv", "videolectures", "khan-academy", "ted-ed"}.issubset(channel_ids))

    def test_public_content_starts_with_engineering(self):
        content = (ROOT / "barangel-content.js").read_text(encoding="utf-8")
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("active='Engineering & STEM Study'", content)
        self.assertLess(media.index("['Mechanical engineering'"), media.index("['Bible, design & ancient engineering'"))
        self.assertIn("BARANGEL ENGINEERING & LEARNING MEDIA", media)

    def test_supabase_public_catalogue_is_connected_to_learning_pages(self):
        library = (ROOT / "barangel-library.js").read_text(encoding="utf-8")
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("BW.supabase.resources", library)
        self.assertIn("BW.supabase.resources", media)
        self.assertIn("ba_shared_resource_catalog_v1", library)
        self.assertIn("ba_shared_resource_catalog_v1", media)

    def test_router_uses_collection_selector_for_all_views_and_nav(self):
        core = (ROOT / "core.js").read_text(encoding="utf-8")
        self.assertIn("BW.$$('.view').forEach", core)
        self.assertIn("BW.$$('#nav [data-v]').forEach", core)
        self.assertNotIn("BW.$('.view').forEach", core)
        self.assertNotIn("BW.$('#nav [data-v]').forEach", core)

    def test_bottom_navigation_is_explicitly_kept_visible(self):
        css = (ROOT / "barangel-release-polish.css").read_text(encoding="utf-8")
        self.assertIn("#nav", css)
        self.assertIn("position:fixed", css)
        self.assertIn("visibility:visible", css)
        self.assertIn("barangel-release-polish.css", self.html)

    def test_wonder_chat_composer_and_navigation_restoration_styles_are_loaded(self):
        css_path = ROOT / "barangel-interface-restoration.css"
        self.assertTrue(css_path.exists())
        css = css_path.read_text(encoding="utf-8")
        self.assertIn("#v-wonder.view.on", css)
        self.assertIn("#v-wonder .composer", css)
        self.assertIn("#v-wonder #inp", css)
        self.assertIn("#nav", css)
        self.assertIn("position:fixed", css)
        self.assertIn("z-index:220", css)
        self.assertIn("barangel-interface-restoration.css", self.html)

    def test_failed_page_renders_a_recovery_surface_instead_of_blank_content(self):
        core = (ROOT / "core.js").read_text(encoding="utf-8")
        self.assertIn("function showRouteFallback", core)
        self.assertIn("We are restoring this section", core)


    def test_wonder_workspace_foundation_is_loaded_and_preserves_composer(self):
        self.assertIn("wonder-workspace-foundation.css", self.html)
        css = (ROOT / "wonder-workspace-foundation.css").read_text(encoding="utf-8")
        for required in (
            "position:fixed!important",
            "inset:var(--ba-workspace-top)",
            "#v-wonder .msgs",
            "#v-wonder .composer",
            "#v-wonder #inp",
            "#v-wonder #b-attach",
            "#v-wonder #b-go",
            "#v-wonder .wpane.wbrowse.on",
            "#v-wonder .wpane.wwatch.on",
        ):
            with self.subTest(rule=required):
                self.assertIn(required, css)
        # Existing application logic and major workspace styles must remain in place.
        self.assertIn("chat.js", self.html)
        self.assertIn("wonder-workspace.css", self.html)
        self.assertIn("wonder-experience.css", self.html)
        self.assertIn("barangel-interface-restoration.css", self.html)


    def test_wonder_workspace_foundation_is_in_offline_shell(self):
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertRegex(worker, r"const VERSION = 'bw-v\d+';")
        self.assertIn("./wonder-workspace-foundation.css", worker)

    def test_inline_bootstrap_scripts_parse(self):
        inline_scripts = re.findall(r'<script[^>]*>(.*?)</script>', self.html, re.S)
        scripts = [script for script in inline_scripts if script.strip()]
        self.assertTrue(scripts, "Expected inline application bootstrap script")
        for index, script in enumerate(scripts):
            with self.subTest(inline_script=index):
                result = subprocess.run(
                    ["node", "--check", "-"],
                    input=script,
                    text=True,
                    capture_output=True,
                )
                self.assertEqual(result.returncode, 0, result.stderr)

    def test_scroll_hides_only_top_header_not_navigation(self):
        css = (ROOT / "topbar-scroll.css").read_text(encoding="utf-8")
        self.assertIn("body.ba-topbar-hidden #topbar", css)
        self.assertNotIn("body.ba-topbar-hidden #nav", css)
        self.assertNotIn("body.ba-topbar-hidden #ba-workspace-rail", css)
        self.assertIn("#nav,#ba-workspace-rail", css)


    def test_chat_expanded_layout_reserves_navigation_and_header_space_once(self):
        css = (ROOT / "wonder-experience.css").read_text(encoding="utf-8")
        self.assertIn("inset:0 0 var(--ba-nav-height,68px) 0", css)
        self.assertIn("body.ba-topbar-hidden.wonder-expanded #v-wonder .wtabs", css)
        self.assertIn("body.wonder-expanded #ba-workspace-rail{display:none!important}", css)
        self.assertNotIn("calc(var(--top) + 40px + env(safe-area-inset-top))", css)
        self.assertIn("#topbar{position:fixed!important", css)

    def test_chat_has_compact_responsive_header_and_full_composer(self):
        css = (ROOT / "wonder-workspace-foundation.css").read_text(encoding="utf-8")
        self.assertIn('grid-template-areas:"avatar info mode display speak threads"', css)
        self.assertIn('grid-template-areas:"avatar info info speak threads" "mode mode display display ."', css)
        self.assertIn("#v-wonder #inp:focus", css)
        self.assertIn("#v-wonder #b-go", css)


    def test_public_connect_page_reports_real_status_without_exposing_admin_settings(self):
        source = (ROOT / "hub.js").read_text(encoding="utf-8")
        self.assertIn("function renderPublicStatus(root)", source)
        self.assertIn("if (!isUnlocked()) { renderPublicStatus(root); return; }", source)
        self.assertIn("fetch(base + '/api/health'", source)
        self.assertIn("fetch(base + '/api/status'", source)
        self.assertIn("cn-owner-access", source)
        self.assertIn("API tokens belong in server secrets", source)

    def test_public_navigation_has_no_empty_or_private_destinations(self):
        nav = (ROOT / "barangel-royal-navigation.js").read_text(encoding="utf-8")
        self.assertIn("['connect','Connections & Integrations'", nav)
        hub = (ROOT / "hub.js").read_text(encoding="utf-8")
        self.assertIn("renderPublicStatus(root)", hub)
    def test_movie_route_is_a_studio_movie_tab_alias(self):
        source = (ROOT / "studio.js").read_text(encoding="utf-8")
        self.assertIn("BW.views.movie = { show() { S.tab = 'movie'; setTimeout(() => BW.go('studio'), 0); } }", source)
        self.assertIn("movie", self.html)


    def test_universe_images_resolve_to_existing_branded_assets(self):
        source = (ROOT / "core.js").read_text(encoding="utf-8")
        for asset in ("hero-tech.jpg", "supercar-metropolis-39883511352cdb34.webp", "barangel-lab.jpg", "tech-ai.jpg", "wonder-ai.jpg"):
            with self.subTest(asset=asset):
                self.assertIn(asset, source)
                self.assertTrue((ROOT / asset).is_file(), f"Mapped visual asset is missing: {asset}")

    def test_university_catalogue_is_available_at_first_choice_path_and_offline(self):
        self.assertTrue((ROOT / "data/university.json").is_file())
        self.assertEqual(
            (ROOT / "data/university.json").read_text(encoding="utf-8"),
            (ROOT / "university.json").read_text(encoding="utf-8"),
        )
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("'./data/university.json'", worker)


    def test_universe_image_slots_have_real_bundled_mappings(self):
        import json
        images = json.loads((ROOT / "data/images.json").read_text(encoding="utf-8"))
        required = {
            "afro-spaceship": "hero-tech.jpg",
            "golden-city": "supercar-metropolis-39883511352cdb34.webp",
            "energy-city": "tech-ai.jpg",
            "shamayim": "wonder-ai.jpg",
        }
        for slot, asset in required.items():
            with self.subTest(slot=slot):
                self.assertEqual(images.get(slot), asset)
                self.assertTrue((ROOT / asset).is_file())
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn("Object.assign({}, BW.images || {}, images || {})", app)


    def test_install_invitation_does_not_block_site_navigation(self):
        js = (ROOT / "wonder-experience.js").read_text(encoding="utf-8")
        css = (ROOT / "wonder-experience.css").read_text(encoding="utf-8")
        self.assertIn("setTimeout(showInstallDialog,6000)", js)
        self.assertNotIn('aria-modal="true" aria-labelledby="ba-install-title"', js)
        self.assertIn("pointer-events:none", css)
        self.assertIn(".ba-install-card{position:relative;pointer-events:auto", css)


    def test_media_library_keeps_non_youtube_video_sources_and_loads_more(self):
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("const isVideoResult", media)
        self.assertIn("const key=id||embed||url", media)
        self.assertIn("data-ba-media-study-url", media)
        self.assertIn("cachedGalleryVideos", media)
        self.assertIn("searchImages('engineering machines gears turbines automotive engines energy systems African architecture'", media)
        self.assertIn("barAngel Study Tutor", media)
        self.assertIn("data-ba-media-more", media)
        self.assertIn("unique.slice(0,1200)", media)
        self.assertIn("const isVideoResult", media)
        self.assertIn("source_search", (ROOT / "wonder_resource_engine.py").read_text(encoding="utf-8"))
        self.assertIn("ba_media_discovery_cache_v3", media)
        topics = media.split("const TOPICS=[", 1)[1].split(" ];", 1)[0]
        self.assertGreaterEqual(topics.count("["), 40)
        self.assertIn("barAngel collection goal: <b>1,000+</b>", media)
        self.assertIn(".catch(()=>({results:{}}))", media)
        tv = (ROOT / "wonder-media-tv.js").read_text(encoding="utf-8")
        self.assertIn("data/barangel_channels.json?tv=", tv)
        self.assertIn("await response.json()", tv)
        self.assertIn("host === 'www.dailymotion.com'", tv)
        self.assertIn("host === 'player.vimeo.com'", tv)

    def test_study_discovery_rate_limit_supports_40_topic_refresh(self):
        app_source = (ROOT / "app.py").read_text(encoding="utf-8")
        self.assertIn('@auth.rate("content_search", 60, 60)', app_source)
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        topics = media.split("const TOPICS=[", 1)[1].split(" ];", 1)[0]
        self.assertGreaterEqual(topics.count("["), 40)

    def test_university_has_expanded_practical_and_bible_curriculum_tracks(self):
        university = (ROOT / "university.js").read_text(encoding="utf-8")
        for track in ("Industrial:", "Energy:", "Craft:", "AfricanTechnology:", "BibleStudies:", "Nations:"):
            with self.subTest(track=track):
                self.assertIn(track, university)
        self.assertRegex(self.html, r"university\.js\?v=\d+")
        visuals = (ROOT / "university-course-visual-media.js").read_text(encoding="utf-8")
        for visual_track in ("Industrial:", "Energy:", "Craft:", "AfricanTechnology:", "BibleStudies:", "Nations:"):
            with self.subTest(visual_track=visual_track):
                self.assertIn(visual_track, visuals)
        self.assertRegex(self.html, r"university-course-visual-media\.js\?v=\d+")
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertRegex(worker, r"const VERSION = 'bw-v\d+';")

    def test_real_webgl_workshop_is_loaded_and_cached_offline(self):
        self.assertRegex(self.html, r"barangel-3d-workshop\.js\?v=\d+")
        self.assertRegex(self.html, r"barangel-3d-workshop\.css\?v=\d+")
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("'./barangel-3d-workshop.js'", worker)
        self.assertIn("'./barangel-3d-workshop.css'", worker)
        source = (ROOT / "barangel-3d-workshop.js").read_text(encoding="utf-8")
        for feature in ("canvas.getContext('webgl'", "gl.drawArrays(gl.TRIANGLES", "function gear(", "function makeModel(", "requestAnimationFrame", "ba3d-t1", "ba3d-t2", "ba3d-rpm"):
            with self.subTest(feature=feature):
                self.assertIn(feature, source)
        self.assertIn("not a finite-element, CFD", source)

    def test_android_download_publishes_verified_signed_release_not_debug_apk(self):
        workflow = (ROOT / ".github/workflows/android-build.yml").read_text(encoding="utf-8")
        config = (ROOT / "mobile/scripts/configure-android.mjs").read_text(encoding="utf-8")
        self.assertIn("assembleDebug assembleRelease bundleRelease", workflow)
        self.assertIn("app/build/outputs/apk/release/app-release.apk", workflow)
        self.assertIn("apksigner", workflow)
        self.assertIn("application-id", workflow)
        self.assertIn("signingConfig signingConfigs.debug", config)
        self.assertNotIn("cp mobile/android/app/build/outputs/apk/debug/app-debug.apk release-dist/Wonder-AI-barAngel.apk", workflow)
        result = subprocess.run(["node", "--check", str(ROOT / "mobile/scripts/configure-android.mjs")], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_workshop_enhancements_wrap_the_operational_base_renderer(self):
        scripts = re.findall(r'<script src="([^"]+)"', self.html)
        order = {name: next((i for i, path in enumerate(scripts) if name in path), -1) for name in (
            "barangel-operational-pages.js", "barangel-labs.js", "barangel-media-network.js",
            "barangel-engineering-centre.js", "barangel-inventor-laboratory.js", "barangel-3d-workshop.js"
        )}
        self.assertTrue(all(i >= 0 for i in order.values()), order)
        self.assertEqual(list(order.values()), sorted(order.values()), order)
        inventor = (ROOT / "barangel-inventor-laboratory.js").read_text(encoding="utf-8")
        workshop = (ROOT / "barangel-3d-workshop.js").read_text(encoding="utf-8")
        self.assertIn("const old=BW.views.workshops&&BW.views.workshops.show", inventor)
        self.assertIn("const previous=BW.views.workshops&&BW.views.workshops.show", workshop)


    def test_practical_university_and_separate_kingdom_collection_are_loaded(self):
        self.assertIn("barangel-practical-university.js?v=2", self.html)
        source = (ROOT / "barangel-practical-university.js").read_text(encoding="utf-8")
        for feature in ("Discover / refresh 500+ resources", "Bezalel Practical University",
                        "LoveWorld Kingdom Media", "Pastor Chris Digital Library",
                        "African appropriate technology", "Build an AI system from scratch",
                        "SHAMAYIM: design a multipurpose machine", "500+",
                        "function discover(", "function showBook(", "function showCourse("):
            with self.subTest(feature=feature):
                self.assertIn(feature, source)
        self.assertGreaterEqual(source.split("const TOPICS=[", 1)[1].split("];", 1)[0].count("','"), 35)
        self.assertGreaterEqual(source.split("const COURSES=[", 1)[1].split("];", 1)[0].count("{id:"), 18)
        self.assertGreaterEqual(source.split("const BOOKS=[", 1)[1].split("];", 1)[0].count("{id:"), 5)

    def test_practical_university_artwork_is_loaded_and_cached(self):
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("'./barangel-practical-university.js'", worker)
        for art in ("engine", "gears", "pump", "solar", "forge", "wood", "weld", "ai", "shamayim", "bezalel", "africa", "foundry", "masonry", "textile", "ceramics", "agri", "tools", "technology"):
            path = ROOT / "assets" / "practical" / (art + ".svg")
            with self.subTest(art=art):
                self.assertTrue(path.is_file(), f"Missing course illustration: {path}")
                self.assertIn("'./assets/practical/" + art + ".svg'", worker)

    def test_ai_study_book_contains_readable_python_examples(self):
        source = (ROOT / "barangel-practical-university.js").read_text(encoding="utf-8")
        self.assertIn("LABEL_WORDS", source)
        self.assertIn("def retrieve(question, passages, limit=3)", source)
        self.assertIn("ch[3]?'<pre class=\"bapu-code\">", source)

    def test_practical_course_infographics_are_rendered_and_cached(self):
        source = (ROOT / "barangel-practical-university.js").read_text(encoding="utf-8")
        self.assertIn("function infographic(c)", source)
        for diagram in ("engine", "gears", "pump", "solar", "ai", "shamayim"):
            path = ROOT / "assets" / "practical" / "infographics" / (diagram + ".svg")
            with self.subTest(diagram=diagram):
                self.assertTrue(path.is_file(), f"Missing course infographic: {path}")
                self.assertIn("'./assets/practical/infographics/" + diagram + ".svg'", (ROOT / "service-worker.js").read_text(encoding="utf-8"))

    def test_loveworld_collection_is_separate_and_topic_organised(self):
        source = (ROOT / "barangel-practical-university.js").read_text(encoding="utf-8")
        kingdom = source.split("const KING=[", 1)[1].split("];", 1)[0]
        for topic in ("Success and Christian living", "Creativity and excellence",
                      "Money, prosperity and stewardship", "The Holy Spirit",
                      "End times and the return of Christ", "Faith, prayer and the Word"):
            with self.subTest(topic=topic):
                self.assertIn(topic, kingdom)
        self.assertIn("function openKingdom()", source)
        self.assertIn("function openPractical()", source)

    def test_shamayim_academy_selector_helper_matches_its_call_sites(self):
        source = (ROOT / "shamayim-academy.js").read_text(encoding="utf-8")
        self.assertIn("const $=(s,root=document)=>root.querySelector(s)", source)
        self.assertIn("function enhanceWorkshops()", source)
        self.assertIn("function enhanceWorlds()", source)

    def test_technology_page_resolves_private_library_and_online_visuals(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("function hydrateTechnologyVisuals(root, rows)", app)
        self.assertIn("window.BAUniversityVisualMedia", app)
        self.assertIn("power transmission gearbox gears clutch shaft", app)
        self.assertIn("welding brazing fabrication metal workshop", app)
        self.assertIn("app.js?v=13", index)
        self.assertGreaterEqual(int(re.search(r"const VERSION = 'bw-v(\d+)';", worker).group(1)), 136)


    def test_wonder_chat_fullscreen_mode_is_route_driven_and_keeps_navigation(self):
        core = (ROOT / "core.js").read_text(encoding="utf-8")
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        css = (ROOT / "wonder-chat-immersive-r2.css").read_text(encoding="utf-8")
        chat = (ROOT / "chat.js").read_text(encoding="utf-8")
        self.assertIn("classList.toggle('wonder-expanded', name === 'wonder')", core)
        self.assertIn("id=\"ba-chat-close\"", index)
        self.assertIn("wonder-chat-immersive-r2.css", index)
        self.assertIn("#nav{z-index:160", css)
        self.assertIn("$('#ba-chat-close').addEventListener('click', () => BW.go('home'))", chat)
        self.assertIn("if (followOutput) messageBox.scrollTop = messageBox.scrollHeight", chat)


    def test_cloudflare_preview_uses_isolated_d1_and_preview_ai_binding(self):
        config = tomllib.loads((ROOT / "cloudflare/wrangler.toml").read_text(encoding="utf-8"))
        self.assertEqual(config["previews"]["vars"]["GITHUB_REPO"], "wandabarangel-max/barangel-wonder")
        self.assertEqual(config["previews"]["ai"]["binding"], "AI")
        self.assertEqual(config["d1_databases"][0]["database_id"], "22be4df1-70ab-4335-a839-722426ad9d48")
        self.assertEqual(config["previews"]["d1_databases"][0]["database_name"], "barangel-wonder-preview")
        self.assertEqual(config["previews"]["d1_databases"][0]["database_id"], "9bb50062-2039-4707-941a-36c46e46729e")
        self.assertNotEqual(config["d1_databases"][0]["database_id"], config["previews"]["d1_databases"][0]["database_id"])


if __name__ == "__main__":
    unittest.main()
