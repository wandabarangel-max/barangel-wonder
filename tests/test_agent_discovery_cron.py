import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from flask import Flask
import agent_control


class AgentDiscoveryCronTests(unittest.TestCase):
    def setUp(self):
        self.app = Flask(__name__)
        self.app.register_blueprint(agent_control.bp)
        self.client = self.app.test_client()

    def test_cron_requires_a_secret(self):
        with patch.dict(os.environ, {"CRON_SECRET": "", "AGENT_CRON_SECRET": ""}, clear=False):
            response = self.client.get("/api/cron/agent-discovery")
        self.assertEqual(response.status_code, 503)

    def test_cron_rejects_an_invalid_secret(self):
        with patch.dict(os.environ, {"CRON_SECRET": "correct-secret"}, clear=False):
            response = self.client.get("/api/cron/agent-discovery",
                                       headers={"Authorization": "Bearer wrong-secret"})
        self.assertEqual(response.status_code, 401)

    def test_cron_uses_free_provider_fallback_and_stages_candidates(self):
        result = {
            "agent_name": "Free GPU Orchestrator",
            "results": [{"title": "Open video model", "url": "https://example.org/model",
                         "snippet": "Open model metadata", "source": "public model catalogue"}],
            "search_calls": 1,
            "report": "Reviewed source metadata."
        }
        with patch.dict(os.environ, {"CRON_SECRET": "correct-secret"}, clear=False), \
             patch.object(agent_control, "ai", None), \
             patch.object(agent_control, "_run_free_research_agent", return_value=result), \
             patch.object(agent_control, "_read_candidates", return_value=[]), \
             patch.object(agent_control, "_write_candidates", return_value={"ok": True, "persistent": True}):
            response = self.client.get("/api/cron/agent-discovery",
                                       headers={"Authorization": "Bearer correct-secret"})
        data = response.get_json()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data["added"], 1)
        self.assertIn("pending_review", data["candidates"][0]["status"])
        self.assertIn("nothing was published", data["note"].lower())


if __name__ == "__main__":
    unittest.main()
