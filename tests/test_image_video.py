"""Provider-output validation tests; no external AI provider calls are made."""
import base64
import unittest
from pathlib import Path
from unittest.mock import patch

import image
import video
import apis

ROOT = Path(__file__).resolve().parents[1]


class ImageOutputTests(unittest.TestCase):
    PNG = b"\x89PNG\r\n\x1a\n" + b"test-image-data"

    def test_accepts_real_png_payload_and_normalises_mime(self):
        result = image._image_payload(self.PNG, "text/html")
        self.assertEqual(result["mime"], "image/png")
        self.assertEqual(base64.b64decode(result["b64"]), self.PNG)

    def test_rejects_html_error_page_disguised_as_image(self):
        with self.assertRaisesRegex(apis.ProviderError, "not a recognised"):
            image._image_payload(b"<html>provider error</html>", "image/png")

    def test_rejects_invalid_base64(self):
        with self.assertRaisesRegex(apis.ProviderError, "invalid base64"):
            image._validate_result({"b64": "not base64!"})

    def test_falls_back_when_provider_returns_invalid_image(self):
        first = {"id": "first", "name": "First", "adapter": "test"}
        second = {"id": "second", "name": "Second", "adapter": "test"}
        with patch.object(image, "active", return_value=[first, second]), \
             patch.dict(image.ADAPTERS, {"test": lambda *args: {"b64": "bad", "mime": "image/png"}}), \
             patch.object(image, "note"):
            with self.assertRaises(apis.AllFailed):
                image.route_image("a clear test image")


class VideoOutputTests(unittest.TestCase):
    def test_rejects_non_http_video_urls(self):
        with self.assertRaisesRegex(apis.ProviderError, "invalid video URL"):
            video._video_url("javascript:alert(1)")

    def test_accepts_provider_https_video_url(self):
        self.assertEqual(video._video_url("https://cdn.example/video.mp4"),
                         "https://cdn.example/video.mp4")

    def test_fal_terminal_failure_does_not_wait_until_timeout(self):
        rec = {"base_url": "https://queue.example", "model": "test-model",
               "key_env": "TEST_VIDEO_KEY", "extra": {}}
        responses = [
            type("Response", (), {"json": lambda self: {
                "status_url": "https://queue.example/status/1",
                "response_url": "https://queue.example/result/1"}})(),
            type("Response", (), {"json": lambda self: {"status": "FAILED", "error": "model unavailable"}})()
        ]
        with patch.object(video, "http", side_effect=responses), \
             patch.object(video, "check", side_effect=lambda response: response), \
             patch.object(video, "key_of", return_value="test-key"):
            with self.assertRaisesRegex(apis.ProviderError, "fal task failed"):
                video.fal_video(rec, "test prompt", None, {})


    def test_image_reference_rerender_preserves_prompt_and_workflow_selection(self):
        source = (ROOT / "studio.js").read_text(encoding="utf-8")
        self.assertIn("imagePrompt: '', imageWorkflow: 'team'", source)
        self.assertIn("prompt.oninput=()=>{S.imagePrompt=prompt.value;}", source)
        self.assertIn("workflow.onchange=()=>{S.imageWorkflow=workflow.value;}", source)
        self.assertIn("S.imagePrompt=$('#s-p',body)?.value||S.imagePrompt", source)
        self.assertIn("S.imageWorkflow=$('#s-team-mode',body)?.value||S.imageWorkflow", source)

    def test_reference_sheet_errors_are_handled_and_blueprint_fallback_is_reported(self):
        source = (ROOT / "studio.js").read_text(encoding="utf-8")
        self.assertIn("let referenceSheet=null;", source)
        self.assertIn("A reference image could not be read.", source)
        self.assertIn("analysisSucceeded:false", source)
        self.assertIn("Reference analysis was unavailable", source)
        self.assertIn("Direct prompt fallback · reference analysis unavailable", source)


    def test_long_duration_candidates_prioritise_kling(self):
        records = [
            {"id": "short", "adapter": "modelscope_video", "extra": {}},
            {"id": "long", "adapter": "fal_video", "extra": {"max_duration": 45}},
        ]
        ordered = video._ordered_candidates(records, 20)
        self.assertEqual([item["id"] for item in ordered], ["long", "short"])

    def test_fal_kling_uses_documented_reference_field_and_requested_duration(self):
        rec = {"base_url": "https://queue.fal.run", "model": "kling/v4.5-preview/text-to-video",
               "key_env": "FAL_KEY", "extra": {"i2v_model": "kling/v4.5-preview/image-to-video",
               "image_field": "start_image_url", "duration_field": "duration", "max_duration": 45}}
        class Reply:
            def json(self):
                return {"status_url": "https://queue.fal.run/status/1",
                        "response_url": "https://queue.fal.run/result/1"}
        with patch.object(video, "http", return_value=Reply()) as request, \
             patch.object(video, "check", side_effect=lambda value: value), \
             patch.object(video, "key_of", return_value="test-key"), \
             patch.object(video, "_poll", return_value="https://cdn.test/clip.mp4"):
            result = video.fal_video(rec, "A cinematic African city", "https://cdn.test/start.jpg",
                                     {"duration": 20})
        body = request.call_args.kwargs["json"]
        self.assertEqual(body["start_image_url"], "https://cdn.test/start.jpg")
        self.assertEqual(body["duration"], 20)
        self.assertEqual(result, "https://cdn.test/clip.mp4")

    def test_studio_exposes_clip_and_feature_film_runtime_controls(self):
        source = (ROOT / "studio.js").read_text(encoding="utf-8")
        self.assertIn('id="s-duration"', source)
        self.assertIn('id="m-runtime"', source)
        self.assertIn("duration: 10", source)
        self.assertIn("duration:requestedDuration", source)
        self.assertIn("generated so far:", source)
        self.assertIn("function measuredDuration(blob)", source)
        self.assertIn("Actual clip:", source)
        self.assertIn("image engines ready", source)
        self.assertIn("video providers have their required configuration", source)


    def test_nano_banana_queue_uses_provider_schema_for_generation_and_editing(self):
        class Reply:
            def __init__(self, payload=None, content=b""):
                self.payload = payload or {}
                self.content = content
                self.headers = {"Content-Type": "image/png"}
            def json(self):
                return self.payload
        rec = {"id": "fal-nano-banana-21", "base_url": "https://queue.fal.run",
               "model": "google/nano-banana-2.1", "key_env": "FAL_KEY",
               "extra": {"i2i_model": "fal-ai/gemini-3.1-flash-image-preview/edit",
                         "aspect_field": "aspect_ratio", "image_field": "image_urls",
                         "image_field_list": True, "resolution": "2K",
                         "output_format": "png", "thinking_level": "medium"}}
        replies = [Reply({"status_url": "https://queue.fal.run/status/1",
                          "response_url": "https://queue.fal.run/result/1"}),
                   Reply({"status": "COMPLETED"}),
                   Reply({"images": [{"url": "https://storage.googleapis.com/output.png"}]})]
        with patch.object(image, "http", side_effect=replies) as request, \
             patch.object(image, "check", side_effect=lambda value: value), \
             patch.object(image, "key_of", return_value="test-key"), \
             patch.object(image, "_download", return_value=ImageOutputTests.PNG), \
             patch.object(image.time, "sleep"):
            result = image.fal_queue_image(rec, "Afrofuturist engineering hero", "16:9")
        body = request.call_args_list[0].kwargs["json"]
        self.assertEqual(body["aspect_ratio"], "16:9")
        self.assertEqual(body["resolution"], "2K")
        self.assertEqual(body["output_format"], "png")
        self.assertEqual(result, ImageOutputTests.PNG)


if __name__ == "__main__":
    unittest.main()
