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


if __name__ == "__main__":
    unittest.main()
