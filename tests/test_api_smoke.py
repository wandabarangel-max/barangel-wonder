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

    def test_disallowed_origin_does_not_receive_cors_permission(self):
        response = self.client.get(
            "/api/health", headers={"Origin": "https://untrusted.example"}
        )
        self.assertNotIn("Access-Control-Allow-Origin", response.headers)


if __name__ == "__main__":
    unittest.main()
