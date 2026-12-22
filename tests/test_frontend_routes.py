import json
import re
import shutil
import subprocess
import unittest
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
        self.assertIn("bw-v81", worker)
        self.assertIn("./wonder-workspace-foundation.css", worker)

    def test_webgl_workshop_is_loaded_and_cached_offline(self):
        self.assertIn("barangel-3d-workshop.js?v=1", self.html)
        self.assertIn("barangel-3d-workshop.css?v=1", self.html)
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("bw-v82", worker)
        self.assertIn("'./barangel-3d-workshop.js'", worker)
        self.assertIn("'./barangel-3d-workshop.css'", worker)

    def test_webgl_workshop_has_real_webgl_and_kinematic_controls(self):
        source = (ROOT / "barangel-3d-workshop.js").read_text(encoding="utf-8")
        for required in (
            "canvas.getContext('webgl'",
            "gl.drawArrays(gl.TRIANGLES",
            "function gear(",
            "function makeModel(",
            "requestAnimationFrame",
            "ba3d-t1",
            "ba3d-t2",
            "ba3d-rpm",
            "ideal external gear-pair rotation",
            "not a finite-element, CFD",
        ):
            with self.subTest(feature=required):
                self.assertIn(required, source)
        css = (ROOT / "barangel-3d-workshop.css").read_text(encoding="utf-8")
        self.assertIn(".ba3d-layout", css)
        self.assertIn("@media(max-width:720px)", css)

    def test_android_release_download_uses_signed_release_variant(self):
        workflow = (ROOT / ".github/workflows/android-build.yml").read_text(encoding="utf-8")
        config = (ROOT / "mobile/scripts/configure-android.mjs").read_text(encoding="utf-8")
        self.assertIn("app/build/outputs/apk/release/app-release.apk", workflow)
        self.assertNotIn("cp mobile/android/app/build/outputs/apk/debug/app-debug.apk release-dist/Wonder-AI-barAngel.apk", workflow)
        self.assertIn("apksigner", workflow)
        self.assertIn("application-id", workflow)
        self.assertIn("signingConfig signingConfigs.debug", config)
        self.assertIn("const releaseBlock = /buildTypes\\\\s*", config)


if __name__ == "__main__":
    unittest.main()
