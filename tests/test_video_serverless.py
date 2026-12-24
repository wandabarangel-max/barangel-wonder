import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import video_serverless as vs  # noqa: E402

REC = {"id": "zai-video", "name": "Z.AI", "adapter": "zai_video", "model": "cogvideox-flash",
       "base_url": "https://example.test/v4", "key_env": "ZAI_KEY", "extra": {}}


class Reply:
    ok, status_code = True, 200

    def __init__(self, data):
        self.data = data

    def json(self):
        return self.data


class VideoServerlessTests(unittest.TestCase):
    def test_submit_then_poll(self):
        replies = [Reply({"id": "task1"}), Reply({"task_status": "PROCESSING"}),
                   Reply({"task_status": "SUCCESS", "video_result": [{"url": "https://cdn.test/a.mp4"}]})]
        with patch.dict(os.environ, {"ZAI_KEY": "x"}), patch.object(vs, "active", return_value=[REC]), \
             patch.object(vs.apis, "registry", return_value=[REC]), \
             patch.object(vs, "http", side_effect=replies):
            ticket = vs.start("a lion", None)
            self.assertNotIn("/", ticket)
            self.assertEqual(vs.status(ticket)["status"], "running")
            done = vs.status(ticket)
        self.assertEqual((done["status"], done["url"]), ("done", "https://cdn.test/a.mp4"))

    def test_forged_ticket_is_rejected(self):
        ticket = vs._pack({"p": "zai-video", "task": {"id": "1"}, "t": 9999999999})
        self.assertIsNone(vs.status(ticket[:-1] + ("0" if ticket[-1] != "0" else "1")))
