"""Fast backend smoke tests. These tests never call external AI providers."""
import unittest
from pathlib import Path

import app as wonder_app

ROOT = Path(__file__).resolve().parents[1]


class WonderApiSmokeTests(unittest.TestCase):
    def setUp(self):
        wonder_app.app.config.update(TESTING=True)
        self.client = wonder_app.app.test_client()

    def test_root_reports_backend_identity(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data["ok"])
        self.assertEqual(data["name"], "barAngel Wonder AI backend")
        self.assertIn("version", data)

    def test_health_endpoint_is_live(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data["ok"])
        self.assertIsInstance(data["time"], int)

    def test_video_route_passes_requested_duration_to_router(self):
        from unittest.mock import patch
        with patch.object(wonder_app.video, "start", return_value={"id": "test-job"}) as start:
            response = self.client.post("/api/video", json={"prompt": "A cinematic African city", "duration": 20})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(start.call_args.args[3], 20)

    def test_public_github_repository_search_uses_public_api(self):
        from unittest.mock import patch
        class FakeResponse:
            status_code = 200
            def raise_for_status(self):
                return None
            def json(self):
                return {"items": [{
                    "full_name": "ollama/ollama",
                    "description": "Run models locally",
                    "html_url": "https://github.com/ollama/ollama",
                    "stargazers_count": 123,
                    "forks_count": 12,
                    "language": "Go",
                    "license": {"spdx_id": "MIT"},
                    "pushed_at": "2026-12-20T00:00:00Z",
                    "topics": ["llm"],
                    "archived": False
                }]}
        with patch.object(wonder_app.requests, "get", return_value=FakeResponse()) as request:
            response = self.client.get("/api/github/repos?q=topic%3Allm")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data["ok"])
        self.assertEqual(data["source"], "GitHub public REST API")
        self.assertEqual(data["results"][0]["name"], "ollama/ollama")
        self.assertEqual(data["results"][0]["license"], "MIT")
        self.assertNotIn("Authorization", request.call_args.kwargs.get("headers", {}))

    def test_public_github_repository_search_requires_query(self):
        response = self.client.get("/api/github/repos")
        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.get_json()["ok"])

    def test_browse_rejects_non_https_url(self):
        response = self.client.post("/api/browse", json={"url": "http://example.com"})
        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.get_json()["ok"])

    def test_page_reader_strips_scripts_and_navigation(self):
        page = wonder_app.search.extract_page(
            b"<html><head><title>Example page</title><script>secret()</script></head>"
            b"<body><nav>Menu</nav><main><p>Useful engineering text.</p></main></body></html>",
            "text/html",
        )
        self.assertEqual(page["title"], "Example page")
        self.assertIn("Useful engineering text.", page["text"])
        self.assertNotIn("secret()", page["text"])
        self.assertNotIn("Menu", page["text"])

    def test_cloudflare_worker_provider_is_in_default_catalog(self):
        ids = {provider["id"] for provider in wonder_app.apis.DEFAULT_APIS}
        self.assertIn("wonder-cloud-chat", ids)

    def test_cloud_gallery_upload_reports_unconfigured_storage(self):
        from unittest.mock import patch
        with patch.dict("os.environ", {"WONDER_CLOUD_URL": "", "WONDER_CLOUD_TOKEN": ""}):
            response = self.client.post("/api/cloud/gallery", data={})
        self.assertEqual(response.status_code, 503)
        self.assertFalse(response.get_json()["ok"])

    def test_cloud_storage_admin_status_requires_auth(self):
        response = self.client.get("/api/admin/cloud/status")
        self.assertEqual(response.status_code, 401)

    def test_unknown_dataset_is_rejected(self):
        response = self.client.get("/api/data/not-a-real-dataset")
        self.assertEqual(response.status_code, 404)
        self.assertFalse(response.get_json()["ok"])

    def test_admin_api_requires_authentication(self):
        response = self.client.get("/api/admin/apis")
        self.assertEqual(response.status_code, 401)
        self.assertFalse(response.get_json()["ok"])

    def test_chat_rejects_empty_conversation_without_provider_call(self):
        response = self.client.post("/api/chat", json={"messages": []})
        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.get_json()["ok"])

    def test_chat_stream_emits_server_sent_events(self):
        from unittest.mock import patch

        events = iter([
            {"type": "delta", "text": "Hello"},
            {"type": "delta", "text": " Wonder"},
            {"type": "done", "provider": "Test provider", "sources": []},
        ])
        with patch.object(wonder_app.chat, "route_chat_stream", return_value=events):
            response = self.client.post(
                "/api/chat/stream",
                json={"messages": [{"role": "user", "content": "Hello"}]},
            )
        self.assertEqual(response.status_code, 200)
        self.assertIn("text/event-stream", response.content_type)
        body = response.get_data(as_text=True)
        self.assertIn('"text": "Hello"', body)
        self.assertIn('"text": " Wonder"', body)
        self.assertIn('"type": "done"', body)

    def test_expanded_chat_provider_catalog_is_present(self):
        ids = {provider["id"] for provider in wonder_app.apis.DEFAULT_APIS}
        self.assertTrue({"mistral-chat", "sambanova-chat", "cohere-chat", "pollinations-v2-chat"}.issubset(ids))

    def test_pollinations_video_adapter_is_registered(self):
        self.assertIn("pollinations_video", wonder_app.apis.ADAPTER_NAMES["video"])
        self.assertIn("pollinations_video", wonder_app.video.ADAPTERS)

    def test_modelscope_image_and_video_adapters_are_registered(self):
        self.assertIn("modelscope_image", wonder_app.apis.ADAPTER_NAMES["image"])
        self.assertIn("modelscope_image", wonder_app.image.ADAPTERS)
        self.assertIn("modelscope_video", wonder_app.apis.ADAPTER_NAMES["video"])
        self.assertIn("modelscope_video", wonder_app.video.ADAPTERS)
        self.assertIn("modelscope_video", wonder_app.apis.I2V_ADAPTERS)

    def test_barangel_visual_endpoint_pulls_licensed_reference_results(self):
        from unittest.mock import patch
        sample = [{"title": "Solar panels", "thumb": "https://commons.example/solar.jpg",
                   "license": "CC BY-SA", "artist": "Example artist", "url": "https://commons.wikimedia.org/wiki/File:Solar.jpg"}]
        with patch.object(wonder_app.search, "commons_images", return_value=sample) as search_images:
            response = self.client.get("/api/barangel/visuals?category=energy")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data["ok"])
        self.assertEqual(data["source"], "Wikimedia Commons")
        self.assertEqual(data["results"][0]["license"], "CC BY-SA")
        search_images.assert_called_once()

    def test_founder_visual_search_requires_approved_reference_images(self):
        from unittest.mock import patch
        with patch.object(wonder_app.search, "commons_images") as search_images:
            response = self.client.get("/api/barangel/visuals?category=founder")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["results"], [])
        self.assertIn("user-approved", response.get_json()["message"])
        search_images.assert_not_called()

    def test_disallowed_origin_does_not_receive_cors_permission(self):
        response = self.client.get(
            "/api/health", headers={"Origin": "https://untrusted.example"}
        )
        self.assertNotIn("Access-Control-Allow-Origin", response.headers)

    def test_federated_search_uses_single_wave_for_all_public_sources(self):
        source = (ROOT / "wonder_resource_engine.py").read_text(encoding="utf-8")
        self.assertIn("max_workers=min(24, max(1, len(names)))", source)


if __name__ == "__main__":
    unittest.main()
