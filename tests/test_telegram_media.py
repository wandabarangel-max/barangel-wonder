import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from flask import Flask
import telegram_media


class TelegramMediaTests(unittest.TestCase):
    def setUp(self):
        self.app = Flask(__name__)
        self.app.register_blueprint(telegram_media.bp)
        self.client = self.app.test_client()

    def test_status_does_not_expose_credentials(self):
        env = {"TELEGRAM_API_ID": "12345", "TELEGRAM_API_HASH": "private-api-hash",
               "TELEGRAM_SESSION": "super-secret-session-value",
               "TELEGRAM_PUBLIC_CHANNELS": "channel_name"}
        with patch.dict(os.environ, env, clear=False):
            response = self.client.get("/api/media/telegram/status")
        data = response.get_json()
        self.assertTrue(data["configured"])
        self.assertNotIn("super-secret-session-value", str(data))
        self.assertNotIn("private-api-hash", str(data))

    def test_public_channel_allowlist_is_validated_and_deduplicated(self):
        with patch.dict(os.environ, {"TELEGRAM_PUBLIC_CHANNELS":
                                     "@engineering_lab,engineering_lab,short,x;bad,valid_channel"}, clear=False):
            self.assertEqual(telegram_media._channels(), ["engineering_lab", "short", "valid_channel"])

    def test_search_requires_a_query(self):
        response = self.client.get("/api/media/telegram/search?q=x")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["results"], [])

    def test_stream_rejects_channel_outside_allowlist_before_connecting(self):
        with patch.dict(os.environ, {"TELEGRAM_PUBLIC_CHANNELS": "engineering_lab"}, clear=False), \
             patch.object(telegram_media, "_client", side_effect=AssertionError("must not connect")):
            response = self.client.get("/api/media/telegram/stream/private_group/123")
        self.assertEqual(response.status_code, 404)

    def test_search_reports_actionable_unconfigured_state(self):
        env = {"TELEGRAM_API_ID": "", "TELEGRAM_API_HASH": "",
               "TELEGRAM_SESSION": "", "TELEGRAM_PUBLIC_CHANNELS": ""}
        with patch.dict(os.environ, env, clear=False):
            response = self.client.get("/api/media/telegram/search?q=engine")
        self.assertEqual(response.status_code, 503)
        self.assertIn("not configured", response.get_json()["error"].lower())


if __name__ == "__main__":
    unittest.main()
