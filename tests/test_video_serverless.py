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

    def test_excluded_provider_is_skipped(self):
        other = dict(REC, id="second", name="Second")
        with patch.dict(os.environ, {"ZAI_KEY": "x", "SECRET_KEY": "s", "ALLOW_PAID_VIDEO": "true"}), \
             patch.object(vs, "active", return_value=[REC, other]), \
             patch.object(vs.apis, "registry", return_value=[REC, other]), \
             patch.object(vs, "http", side_effect=[Reply({"id": "t"}), Reply({"task_status": "FAIL"})]):
            status = vs.status(vs.start("a lion", None, exclude=("zai-video",)))
        self.assertEqual((status["provider_id"], status["status"]), ("second", "failed"))

    def test_paid_provider_is_not_used_without_per_job_opt_in(self):
        fal = {"id": "fal-h3-max-video", "name": "fal H3", "adapter": "fal_video",
               "model": "minimax/h3-max/text-to-video", "base_url": "https://queue.fal.run",
               "key_env": "FAL_KEY", "extra": {}}
        with patch.dict(os.environ, {"FAL_KEY": "x", "VIDEO_JOB_SECRET": "test-secret",
                                     "ALLOW_PAID_VIDEO": ""}), \
             patch.object(vs, "active", return_value=[fal]):
            with self.assertRaises(vs.AllFailed):
                vs.start("cinematic test", None, allow_paid=False)

    def test_paid_provider_is_available_after_explicit_per_job_opt_in(self):
        fal = {"id": "fal-h3-max-video", "name": "fal H3", "adapter": "fal_video",
               "model": "minimax/h3-max/text-to-video", "base_url": "https://queue.fal.run",
               "key_env": "FAL_KEY", "extra": {}}
        with patch.dict(os.environ, {"FAL_KEY": "x", "VIDEO_JOB_SECRET": "test-secret",
                                     "ALLOW_PAID_VIDEO": ""}), \
             patch.object(vs, "active", return_value=[fal]), \
             patch.object(vs, "_submit", return_value={"id": "fal-task"}), \
             patch.object(vs, "_pack", return_value="signed-ticket") as pack:
            result = vs.start("cinematic test", None, allow_paid=True)
        self.assertEqual(result, "signed-ticket")
        self.assertEqual(pack.call_args.args[0]["p"], "fal-h3-max-video")

    def test_fal_h3_quality_profile_sets_requested_resolution(self):
        rec = {"id": "fal-h3-max-video", "name": "fal H3", "adapter": "fal_video",
               "model": "minimax/h3-max/text-to-video", "base_url": "https://queue.fal.run",
               "key_env": "FAL_KEY", "extra": {"duration_field": "duration", "max_duration": 15}}
        with patch.object(vs, "_json_response", return_value={
                "status_url": "https://queue.fal.run/status/1",
                "response_url": "https://queue.fal.run/result/1"}) as request, \
             patch.object(vs, "_safe_poll_url", side_effect=lambda url, host: url), \
             patch.object(vs, "key_of", return_value="test-key"):
            vs._submit(rec, "engineering scene", None, vs.time.monotonic() + 20,
                       10, "high")
        self.assertEqual(request.call_args.kwargs["json"]["resolution"], "1080P")

    def test_modelscope_quality_profile_increases_steps(self):
        rec = {"id": "modelscope-video", "name": "ModelScope", "adapter": "modelscope_video",
               "model": "Wan/T2V", "base_url": "https://api-inference.modelscope.ai",
               "key_env": "MODELSCOPE_TOKEN", "extra": {}}
        with patch.object(vs, "_json_response", return_value={"task_id": "ms-1"}) as request, \
             patch.object(vs, "bearer", return_value={"Authorization": "Bearer test"}):
            vs._submit(rec, "engineering scene", None, vs.time.monotonic() + 20,
                       5, "high")
        self.assertEqual(request.call_args.kwargs["json"]["steps"], 30)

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


    def test_bigmodel_task_id_and_succeed_status_are_supported(self):
        rec = dict(REC, id="bigmodel-cogvideox-flash", base_url="https://open.bigmodel.cn/api/paas/v4",
                   key_env="BIGMODEL_KEY")
        with patch.dict(os.environ, {"BIGMODEL_KEY": "x", "VIDEO_JOB_SECRET": "test-secret"}), \
             patch.object(vs, "_json_response", return_value={"task_id": "task-big"}):
            self.assertEqual(vs._submit(rec, "cinematic city", None,
                                       __import__("time").monotonic() + 20), {"id": "task-big"})
        with patch.object(vs, "_json_response", return_value={
                "task_status": "succeed",
                "video_result": {"url": "https://cdn.test/bigmodel.mp4"}}):
            state, url = vs._check(rec, {"id": "task-big"})
        self.assertEqual((state, url), ("done", "https://cdn.test/bigmodel.mp4"))

    def test_agnes_image_to_video_submits_reference_image(self):
        rec = {"id": "agnes-video", "name": "Agnes", "adapter": "agnes_video",
               "model": "agnes-video-2.5-flash", "base_url": "https://apihub.agnes-ai.com/v1",
               "key_env": "AGNES_KEY", "extra": {"poll_url": "https://apihub.agnes-ai.com/agnesapi"}}
        with patch.object(vs, "_json_response", return_value={"video_id": "agnes-task"}) as request:
            task = vs._submit(rec, "animate the reference", "https://cdn.test/ref.jpg",
                              __import__("time").monotonic() + 20)
        body = request.call_args.kwargs["json"]
        self.assertEqual(body["image_url"], "https://cdn.test/ref.jpg")
        self.assertEqual(task, {"id": "agnes-task"})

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


    def test_long_duration_jobs_try_kling_before_short_clip_providers(self):
        records = [
            {"id": "modelscope", "adapter": "modelscope_video", "extra": {"duration": 8}},
            {"id": "veo", "adapter": "fal_video", "extra": {"max_duration": 8}},
            {"id": "kling", "adapter": "fal_video", "extra": {"max_duration": 45}},
        ]
        ordered = vs._ordered_candidates(records, 20)
        self.assertEqual([item["id"] for item in ordered], ["kling", "modelscope", "veo"])

    def test_fal_kling_submit_passes_start_frame_and_duration(self):
        rec = {"id": "fal-kling-45", "name": "Kling 4.5", "adapter": "fal_video",
               "model": "kling/v4.5-preview/text-to-video", "base_url": "https://queue.fal.run",
               "key_env": "FAL_KEY", "extra": {"i2v_model": "kling/v4.5-preview/image-to-video",
               "image_field": "start_image_url", "duration_field": "duration", "max_duration": 45}}
        with patch.object(vs, "_json_response", return_value={
                "status_url": "https://queue.fal.run/status/1",
                "response_url": "https://queue.fal.run/result/1"}) as request, \
             patch.object(vs, "_safe_poll_url", side_effect=lambda url, host: url), \
             patch.object(vs, "key_of", return_value="test-key"):
            task = vs._submit(rec, "A cinematic shot", "https://cdn.test/start.jpg",
                              __import__("time").monotonic() + 20, 30)
        body = request.call_args.kwargs["json"]
        self.assertEqual(body["start_image_url"], "https://cdn.test/start.jpg")
        self.assertEqual(body["duration"], 30)
        self.assertIn("s", task)
        self.assertIn("r", task)

    def test_ltx_image_to_video_uploads_the_frame_then_polls_its_own_endpoint(self):
        rec = {"id": "hf-ltx-video-distilled", "name": "LTX", "adapter": "hf_ltx_video", "model": "ltx",
               "base_url": "https://lightricks-ltx-video-distilled.hf.space", "key_env": "HF_TOKEN",
               "extra": {"api_name": "text_to_video", "max_duration": 8}}
        replies = [Reply(["/tmp/gradio/ref.png"]), Reply({"event_id": "e1"})]
        with patch.object(vs, "http", side_effect=replies) as http:
            task = vs._submit(rec, "a turning gear", "data:image/png;base64,iVBORw0KGgo=", vs.time.monotonic() + 30, 2)
        self.assertEqual(task, {"e": "e1", "a": "image_to_video"})
        self.assertTrue(http.call_args_list[0].args[1].endswith("/gradio_api/upload"))
        data = http.call_args_list[1].kwargs["json"]["data"]
        self.assertEqual(data[2]["path"], "/tmp/gradio/ref.png")
        self.assertEqual(data[6], "image-to-video")


if __name__ == "__main__":
    unittest.main()
