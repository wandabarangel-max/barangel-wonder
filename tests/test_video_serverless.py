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
    ok = True

    def __init__(self, data, status_code=200):
        self.data, self.status_code = data, status_code

    def json(self):
        return self.data


class VideoServerlessTests(unittest.TestCase):
    def test_submit_then_poll(self):
        replies = [Reply({"request_id": "task1"}), Reply({"task_status": "PROCESSING"}),
                   Reply({"task_status": "SUCCESS", "video_result": [{"url": "https://cdn.test/a.mp4"}]})]
        with patch.dict(os.environ, {"ZAI_KEY": "x", "VIDEO_JOB_SECRET": "test-secret"}), \
             patch.object(vs, "active", return_value=[REC]), patch.object(vs.apis, "registry", return_value=[REC]), \
             patch.object(vs, "http", side_effect=replies):
            ticket = vs.start("a lion", None)
            self.assertNotIn("/", ticket)
            self.assertEqual(vs.status(ticket)["status"], "running")
            done = vs.status(ticket)
        self.assertEqual((done["status"], done["url"]), ("done", "https://cdn.test/a.mp4"))

    def test_forged_ticket_is_rejected(self):
        with patch.dict(os.environ, {"VIDEO_JOB_SECRET": "test-secret"}):
            ticket = vs._pack({"p": "zai-video", "task": {"id": "1"}, "t": int(__import__("time").time())})
            self.assertIsNone(vs._unpack(ticket[:-1] + ("0" if ticket[-1] != "0" else "1")))

    def test_missing_stable_ticket_secret_is_actionable(self):
        with patch.dict(os.environ, {"VIDEO_JOB_SECRET": "", "SECRET_KEY": "", "ADMIN_PASSWORD_HASH": ""}, clear=False), \
             patch.object(vs.auth, "configured", return_value=False):
            with self.assertRaises(vs.ProviderError):
                vs._sign("test")

    def test_replicate_list_output(self):
        self.assertEqual(vs._result_url(["https://cdn.test/video.mp4"]), "https://cdn.test/video.mp4")

    def test_zai_request_id_is_supported(self):
        with patch.dict(os.environ, {"ZAI_KEY": "x", "VIDEO_JOB_SECRET": "test-secret"}), \
             patch.object(vs, "_json_response", return_value={"request_id": "req-1"}):
            self.assertEqual(vs._submit(REC, "prompt", None, __import__("time").monotonic() + 20), {"id": "req-1"})

    def test_polling_exception_is_retryable(self):
        with patch.object(vs, "_unpack", return_value={"p": "zai-video", "task": {"id": "1"}, "t": 1}), \
             patch.object(vs.apis, "registry", return_value=[REC]), \
             patch.object(vs, "_check", side_effect=TimeoutError("upstream timeout")):
            result = vs.status("ticket")
        self.assertEqual(result["status"], "running")
        self.assertEqual(result["retry_after"], 5)

    def test_provider_poll_urls_are_restricted(self):
        self.assertEqual(vs._safe_poll_url("https://queue.fal.run/task/1", "queue.fal.run"),
                         "https://queue.fal.run/task/1")
        with self.assertRaises(vs.ProviderError):
            vs._safe_poll_url("https://attacker.test/steal", "queue.fal.run")


if __name__ == "__main__":
    unittest.main()
