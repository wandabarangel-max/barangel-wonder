"""Regression checks for the browser media routes and offline catalogue loading."""
from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]


class FrontendMediaRecoveryTests(unittest.TestCase):
    def test_media_hub_registers_its_own_route(self):
        source = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("BW.views.mediahub =", source)
        self.assertIn("build(root)", source)
        self.assertIn("data-ba-media-tab=\"channels\"", source)

    def test_connect_module_does_not_replace_canonical_data_loader(self):
        source = (ROOT / "hub.js").read_text(encoding="utf-8")
        self.assertNotIn("BW.data = async", source)
        self.assertNotIn("onrender.com", source)
        self.assertIn("barangel-wonder.vercel.app", source)

    def test_offline_data_cache_ignores_version_query_string(self):
        source = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("caches.match(request, { ignoreSearch: true })", source)
        self.assertIn("'./data/feed.json'", source)
        self.assertIn("'./data/site.json'", source)

    def test_learning_catalogue_is_populated_and_cached_offline(self):
        rows = json.loads((ROOT / "data/learning_resources.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(rows), 20)
        ids = {row["id"] for row in rows}
        self.assertTrue({"mit-ocw", "openlearn-engineering", "nptel", "freecad", "pyodide", "openfoam"}.issubset(ids))
        sw = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("'./data/learning_resources.json'", sw)

    def test_media_hub_uses_inline_video_and_embedded_site_viewers(self):
        source = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("playInline(", source)
        self.assertIn("youtube-nocookie.com/embed/", source)
        self.assertIn("openEmbeddedSite(", source)
        self.assertIn("data-ba-media-open-site", source)
        self.assertIn("data-ba-media-refresh", source)

    def test_loveworld_channels_remain_in_approved_catalogue(self):
        rows = json.loads((ROOT / "data/barangel_channels.json").read_text(encoding="utf-8"))
        ids = {row["id"] for row in rows if row.get("approved") is True}
        self.assertTrue({"lw-nation-tv", "cloveworld-live", "hello-loveworld", "ceflix"}.issubset(ids))

    def test_unified_media_player_browser_and_visual_fallbacks_are_loaded(self):
        source = (ROOT / "wonder-media-experience.js").read_text(encoding="utf-8")
        page = (ROOT / "index.html").read_text(encoding="utf-8")
        sw = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("BW.universalPlayer", source)
        self.assertIn("BW.browser.open", source)
        self.assertIn("youtube-nocookie.com/embed/", source)
        self.assertIn("player.vimeo.com/video/", source)
        self.assertIn("dailymotion.com/embed/video/", source)
        self.assertIn("/videos/embed/", source)
        self.assertIn("archive.org/embed/", source)
        self.assertIn("wme-generated-poster", source)
        self.assertIn("wme-course-label", source)
        self.assertIn("onlineImage(imageQueryFor(title))", source)
        self.assertIn("data-wme-fullscreen", source)
        self.assertIn("BARANGEL STUDY GUIDE", source)
        self.assertIn("BW.browser.launch = browserHome", source)
        self.assertIn("function searchBrowser(query)", source)
        self.assertIn("function browserNavigate(value)", source)
        self.assertIn("wme-browser-shortcuts", source)
        self.assertIn("BW.universalPlayer.embedFor(x)", (ROOT / "university-course-visual-media.js").read_text(encoding="utf-8"))
        self.assertIn("barangel_visual_image_cache_v1", source)
        self.assertIn("/api/content/search?q=", source)
        self.assertIn("&src=images", source)
        self.assertIn("tiktok.com/embed/v2/", source)
        self.assertIn("instagram.com/", source)
        self.assertIn("wme-player-layout", (ROOT / "wonder-media-experience.css").read_text(encoding="utf-8"))
        course = (ROOT / "university-course-visual-media.js").read_text(encoding="utf-8")
        self.assertIn("welding metal fabrication workshop welder", course)
        self.assertIn("visualImage(imageQuery(title))", course)
        self.assertIn("function generatedCourseArt(title)", course)
        self.assertIn("assets/practical/weld.svg", course)
        self.assertIn("assets/practical/engine.svg", course)
        self.assertIn("function hydrateVisualPlaceholders(root)", course)
        self.assertIn("ba-cm-resource-art", course)
        gallery = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("/api/content/search?q=", gallery)
        self.assertIn("&src=images", gallery)
        self.assertIn("Openverse and Wikimedia Commons", gallery)
        self.assertIn("barangel_course_visual_cache_v1", course)
        self.assertIn("request.destination === 'image'", sw)
        self.assertIn("Openverse and", sw)
        self.assertRegex(sw, r"const VERSION = 'bw-v\d+';")
        self.assertIn("wonder-media-experience.js", page)
        self.assertIn("wonder-media-experience.css", page)
        self.assertIn("wonder-media-experience.js", sw)
        self.assertIn("wonder-media-experience.css", sw)


    def test_universal_player_supports_hls_and_federated_peertube_hosts(self):
        source = (ROOT / "wonder-media-experience.js").read_text(encoding="utf-8")
        self.assertIn("loadHlsLibrary()", source)
        self.assertIn("cdn.jsdelivr.net/npm/hls.js", source)
        self.assertIn("mountDirectVideo(stage, embed, title)", source)
        self.assertIn("videos", source)
        self.assertIn("watch", source)
        self.assertIn("PeerTube is federated", source)
        self.assertIn("data-wme-external", source)
        self.assertNotIn("controls playsinline autoplay preload", source)

    def test_video_embed_keeps_original_publisher_url_for_fallback(self):
        source = (ROOT / "wonder-media-experience.js").read_text(encoding="utf-8")
        gallery = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("data-ba-media-source-url", gallery)
        self.assertIn("b.dataset.baMediaSourceUrl || b.dataset.baMediaPlayUrl", source)

    def test_youtube_channel_handle_is_not_mislabeled_as_a_playable_stream(self):
        gallery = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("const playable=!!embed", gallery)
        self.assertIn("Open channel</button>", gallery)
        self.assertNotIn("const playable=!!embed||!!live", gallery)

    def test_transmission_courses_use_transmission_art_before_engine_art(self):
        source = (ROOT / "university-course-visual-media.js").read_text(encoding="utf-8")
        gear = source.index("if(/gearbox|transmission|gear train")
        engine = source.index("if(/engine|automotive|piston")
        self.assertLess(gear, engine)
        self.assertIn("automotive drivetrain gearbox differential cutaway", source)

    def test_wonder_engine_tutor_preserves_design_status_and_engine_fundamentals(self):
        source = (ROOT / "prompts.py").read_text(encoding="utf-8")
        self.assertIn("ENGINEERING AND ENGINE-CONVERSATION RULES", source)
        self.assertIn("Shamayim Flux Engine = CONCEPT", source)
        self.assertIn("50 kW design target, not measured output", source)
        self.assertIn("CI diesel", source)
        self.assertIn("n_in/n_out = z_out/z_in", source)


    def test_image_vault_ranks_engine_visuals_and_displays_technical_corrections(self):
        vault = (ROOT / "barangel-library.js").read_text(encoding="utf-8")
        course = (ROOT / "university-course-visual-media.js").read_text(encoding="utf-8")
        style = (ROOT / "university-course-visual-media.css").read_text(encoding="utf-8")
        self.assertIn("review_note", vault)
        self.assertIn("n_in/n_out = z_out/z_in", vault)
        self.assertIn("oxy-fuel welding", vault)
        self.assertIn("ba-course-image-review", course)
        self.assertIn(".ba-course-image-review", style)

    def test_visual_library_has_specific_engine_transmission_and_welding_categories(self):
        rows = json.loads((ROOT / "data/visual_library.json").read_text(encoding="utf-8"))
        ids = {row["id"] for row in rows["categories"]}
        self.assertTrue({"automotive-engine", "power-transmission", "welding-brazing"}.issubset(ids))


    def test_youtube_playlist_url_is_not_mistaken_for_a_video_id(self):
        source = (ROOT / "wonder-media-experience.js").read_text(encoding="utf-8")
        self.assertIn("var queryId = p.searchParams.get('v')", source)
        self.assertIn("videoseries?list=", source)
        self.assertIn("if (list) return", source)


    def test_studio_uses_coordinated_image_and_motion_agents(self):
        source = (ROOT / "studio.js").read_text(encoding="utf-8")
        self.assertIn("Image Creative Director", source)
        self.assertIn("Motion Director", source)
        self.assertIn("Coordinated AI team (recommended)", source)
        self.assertIn("BW.gen.text(request", source)
        self.assertIn("BW.gen.image({prompt:brief.first_frame_prompt", source)
        self.assertIn("BW.gen.video({ prompt:finalPrompt, image:reference", source)
        self.assertIn("Direct prompt → image generation model", source)

    def test_studio_keeps_direct_mode_as_a_fallback_if_agent_planning_fails(self):
        source = (ROOT / "studio.js").read_text(encoding="utf-8")
        self.assertIn("visual_intent:'Direct prompt fallback'", source)
        self.assertIn("prompt:direct", source)
        self.assertIn("first_frame_prompt:direct,motion_prompt:direct", source)


    def test_barangel_social_profiles_are_preserved_in_the_approved_channel_catalogue(self):
        rows = json.loads((ROOT / "data/barangel_channels.json").read_text(encoding="utf-8"))
        by_id = {row["id"]: row for row in rows}
        expected = {
            "barangel-youtube": ("youtube", "https://www.youtube.com/channel/UCw4Z3WORwen6IkGXq_Xv8aw"),
            "barangel-instagram": ("instagram", "https://www.instagram.com/bar_angel_fire/"),
            "barangel-tiktok": ("tiktok", "https://www.tiktok.com/@barangel.7"),
        }
        for key, (platform, url) in expected.items():
            with self.subTest(channel=key):
                self.assertIn(key, by_id)
                self.assertTrue(by_id[key].get("approved"))
                self.assertEqual(by_id[key].get("platform"), platform)
                self.assertEqual(by_id[key].get("url"), url)

    def test_metricool_and_gmail_integrations_are_real_backend_routes(self):
        source = (ROOT / "integrations.py").read_text(encoding="utf-8")
        for route in (
            '@bp.get("/api/integrations/metricool/test")',
            '@bp.get("/api/integrations/metricool/insights")',
            '@bp.get("/api/integrations/metricool/schedule")',
            '@bp.get("/api/integrations/gmail/start")',
            '@bp.get("/api/integrations/gmail/profile")',
            '@bp.get("/api/integrations/gmail/search")',
        ):
            with self.subTest(route=route):
                self.assertIn(route, source)

    def test_connect_dashboard_does_not_mislabel_existing_social_and_oauth_support_as_planned(self):
        source = (ROOT / "hub.js").read_text(encoding="utf-8")
        self.assertIn("barAngel YouTube, Instagram & TikTok profiles", source)
        self.assertIn("Metricool · Instagram & TikTok publishing / analytics", source)
        self.assertIn("Gmail', 'Backend integration available", source)
        self.assertNotIn("['TikTok account tools', 'Planned'", source)


    def test_archive_movies_are_in_video_results_but_non_video_archive_urls_are_not_assumed_to_be_video(self):
        source = (ROOT / "university-course-visual-media.js").read_text(encoding="utf-8")
        self.assertIn("kind==='movies'", source)
        self.assertIn("mediaKind==='movies'", source)
        self.assertNotIn("archive\\.org/.test(url)", source)


    def test_channels_page_pins_barangel_social_profiles_as_a_separate_group(self):
        source = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("My barAngel Official Channels", source)
        self.assertIn("Your YouTube, Instagram and TikTok profile links are kept together here.", source)
        self.assertIn("source_type==='barAngel first-party'", source)
        catalogue = json.loads((ROOT / "data/barangel_channels.json").read_text(encoding="utf-8"))
        first_party = [row for row in catalogue if row.get("source_type") == "barAngel first-party" and row.get("approved") is True]
        self.assertTrue({"barangel-youtube", "barangel-instagram", "barangel-tiktok"}.issubset({row["id"] for row in first_party}))


    def test_video_cards_receive_forced_title_matched_artwork(self):
        media = (ROOT / "wonder-media-experience.js").read_text(encoding="utf-8")
        visual = (ROOT / "university-course-visual-media.js").read_text(encoding="utf-8")
        self.assertIn("data-wme-video-poster", visual)
        self.assertIn("var forceVideoPoster = card.hasAttribute('data-wme-video-poster')", media)
        self.assertIn("Title-matched engineering artwork", media)

    def test_machine_learning_and_machining_have_distinct_poster_categories(self):
        media = (ROOT / "wonder-media-experience.js").read_text(encoding="utf-8")
        self.assertIn("machine learning|python|computer|software|electronics", media)
        self.assertIn("machining|machine shop|lathe|milling", media)


    def test_cinema_catalogue_has_curated_official_sources_and_originals(self):
        cinema = json.loads((ROOT / "data/cinema.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(cinema.get("sources", [])), 8)
        self.assertGreaterEqual(len(cinema.get("classes", [])), 4)
        items = [item for row in cinema["rows"] for item in row["items"]]
        self.assertTrue({"shamayim-r1", "liberation-saga"}.issubset({item.get("concept") for item in items}))
        source = (ROOT / "barangel-hub.js").read_text(encoding="utf-8")
        self.assertIn("const blocked=", source)
        self.assertIn("const positive=", source)
        self.assertIn("for(let page=1;page<=5", source)
        self.assertIn("const safeDocs=[]", source)
        self.assertIn("cn-discover", source)
        self.assertIn("cn-classes", source)

    def test_cinema_routes_non_youtube_sources_through_unified_player(self):
        source = (ROOT / "barangel-hub.js").read_text(encoding="utf-8")
        self.assertIn("BW.universalPlayer.open({...m,topic:m.genre||'Cinema & learning'})", source)
        self.assertIn("BW.universalPlayer.embedFor(m)", source)

    def test_cinema_catalogue_includes_non_youtube_playable_sources(self):
        cinema = json.loads((ROOT / "data/cinema.json").read_text(encoding="utf-8"))
        items = [item for row in cinema["rows"] for item in row["items"]]
        peertube = [item for item in items if item.get("platform") == "peertube"]
        self.assertGreaterEqual(len(peertube), 3)
        self.assertTrue(all(item.get("url", "").startswith("https://video.blender.org/w/") for item in peertube))
        self.assertTrue(any("Internet Archive" in x["name"] for x in cinema["sources"]))
        self.assertTrue(any("Vimeo" in x["name"] for x in cinema["sources"]))

    def test_engineering_and_african_full_documentaries_are_playable_catalogue_entries(self):
        cinema = json.loads((ROOT / "data/cinema.json").read_text(encoding="utf-8"))
        items = [item for row in cinema["rows"] for item in row["items"]]
        by_title = {item["title"]: item for item in items}
        self.assertIn("Building Stuff: Inventing New Ways to Explore", by_title)
        self.assertIn("Building Stuff: Change It!", by_title)
        self.assertIn("Africa's Great Civilizations: Origins — Hour One", by_title)
        for title in ("Building Stuff: Inventing New Ways to Explore", "Building Stuff: Change It!", "Africa's Great Civilizations: Origins — Hour One"):
            self.assertEqual(by_title[title]["kind"], "full_documentary")
            self.assertRegex(by_title[title]["yt"], r"^[A-Za-z0-9_-]{11}$")

    def test_african_books_libraries_and_research_are_in_shared_catalogues(self):
        articles = json.loads((ROOT / "data/barangel_articles.json").read_text(encoding="utf-8"))
        resources = json.loads((ROOT / "data/learning_resources.json").read_text(encoding="utf-8"))
        links = json.loads((ROOT / "data/barangel_links.json").read_text(encoding="utf-8"))
        article_ids = {x["id"] for x in articles}
        resource_ids = {x["id"] for x in resources}
        link_urls = {x["url"] for x in links}
        self.assertTrue({"aehn-history-african-development", "unisa-african-digital-library", "unilag-engineering-oer", "african-mind-culture-technology"}.issubset(article_ids))
        self.assertTrue({"aehn-african-development", "unisa-african-digital-library", "unilag-engineering-oer", "ajol", "asc-leiden-film-library"}.issubset(resource_ids))
        self.assertIn("https://aehnetwork.org/textbook/", link_urls)
        self.assertIn("https://library.unilag.edu.ng/oer-engineering.html", link_urls)

    def test_content_filters_surface_african_history_philosophy_craft_and_research(self):
        source = (ROOT / "barangel-content.js").read_text(encoding="utf-8")
        self.assertIn("active='Engineering & STEM Study'", source)
        self.assertIn("['all','All approved']", source)
        for category in ("African History & Civilization", "African Philosophy & Design", "Craft & Indigenous Knowledge", "Research & Publications"):
            self.assertIn(category, source)

    def test_cinema_video_ids_are_deduplicated_and_original_articles_are_readable(self):
        cinema = json.loads((ROOT / "data/cinema.json").read_text(encoding="utf-8"))
        ids = [item["yt"] for row in cinema["rows"] for item in row["items"] if item.get("yt")]
        self.assertEqual(len(ids), len(set(ids)))
        articles = json.loads((ROOT / "data/barangel_articles.json").read_text(encoding="utf-8"))
        article_ids = {x["id"] for x in articles}
        self.assertTrue({"ba-african-civilizational-excellence", "ba-african-engineering-heritage", "ba-ubuntu-maat-technology", "ba-african-craft-industrial-design", "ba-shamayim-engineering-architecture"}.issubset(article_ids))
        media = (ROOT / "barangel-media-network.js").read_text(encoding="utf-8")
        self.assertIn("Read full barAngel article", media)
        self.assertIn("BW.library.add({type,title", media)

    def test_cinema_player_uses_mobile_embed_and_publisher_fallback(self):
        source = (ROOT / "barangel-hub.js").read_text(encoding="utf-8")
        self.assertIn("youtube-nocookie.com/embed/", source)
        self.assertIn("Open video at publisher", source)
        self.assertIn("loading=\"eager\"", source)
        self.assertIn("playsinline=1", source)
        self.assertIn("archive.org/details/", source)
        self.assertIn("cn-playback-help", source)

    def test_wonder_tv_supports_native_media_and_eager_embeds(self):
        source = (ROOT / "wonder-media-tv.js").read_text(encoding="utf-8")
        self.assertIn("<video controls playsinline preload=\"metadata\"", source)
        self.assertIn("loading=\"eager\"", source)
        self.assertIn("wm-playback-help", source)
        self.assertIn("parsed.searchParams.set('autoplay','1')", source)
        self.assertIn("BW.universalPlayer.open({...item, topic:item.topic || 'Wonder Study TV'})", source)

    def test_responsive_media_polish_is_loaded_by_the_homepage(self):
        page = (ROOT / "index.html").read_text(encoding="utf-8")
        style = (ROOT / "barangel-media-polish.css").read_text(encoding="utf-8")
        self.assertIn("barangel-media-polish.css?v=1", page)
        self.assertIn("#v-movies .cn-player-frame", style)
        self.assertIn(".wm-player iframe", style)
        self.assertIn("env(safe-area-inset-bottom)", style)
        sw = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn("'./barangel-media-polish.css'", sw)
        self.assertIn("bw-v159", sw)

    def test_video_generation_can_opt_into_paid_provider_fallback(self):
        generation = (ROOT / "gen.js").read_text(encoding="utf-8")
        studio = (ROOT / "studio.js").read_text(encoding="utf-8")
        self.assertIn("allowPaid = false", generation)
        self.assertIn("allow_paid: !!allowPaid", generation)
        self.assertIn("exclude: [...exclude, j.provider_id]", generation)
        self.assertIn("id=\"s-allow-paid\"", studio)
        self.assertIn("allowPaid, onProgress:", studio)
        self.assertIn("allowPaid: !!S.allowPaid", studio)
        self.assertIn("configured key does not guarantee quota", studio)

    def test_barangel_vision_shorts_uses_public_social_embeds_and_learning_ranker(self):
        source = (ROOT / "wonder-media-tv.js").read_text(encoding="utf-8")
        style = (ROOT / "wonder-media-tv.css").read_text(encoding="utf-8")
        self.assertIn("BARANGEL VISION", source)
        self.assertIn("tiktok-embed", source)
        self.assertIn("https://www.tiktok.com/embed.js", source)
        self.assertIn("data-short-social", source)
        self.assertIn("wonderShorts(term)", source)
        self.assertIn("videoEmbed(item)", source)
        self.assertIn("data-short-filter", source)
        self.assertIn("Paste a public TikTok video or Instagram Reel link", source)
        self.assertIn(".wm-shorts{height:min(82vh,960px)", style)
        self.assertIn("scroll-snap-type:y mandatory", style)

    def test_cloudflare_worker_d1_binding_name_matches_live_database(self):
        config = (ROOT / "cloudflare/wrangler.toml").read_text(encoding="utf-8")
        schema = (ROOT / "cloudflare/schema.sql").read_text(encoding="utf-8")
        self.assertIn('database_name = "wonderai"', config)
        self.assertIn("CREATE TABLE IF NOT EXISTS stored_objects", schema)
        self.assertIn("CREATE TABLE IF NOT EXISTS api_rate_limits", schema)

if __name__ == "__main__":
    unittest.main()
