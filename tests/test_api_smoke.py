"""Fast backend smoke tests. These tests never call external AI providers."""
import unittest

import app as wonder_app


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

    def test_disallowed_origin_does_not_receive_cors_permission(self):
        response = self.client.get(
            "/api/health", headers={"Origin": "https://untrusted.example"}
        )
        self.assertNotIn("Access-Control-Allow-Origin", response.headers)


if __name__ == "__main__":
    unittest.main()
