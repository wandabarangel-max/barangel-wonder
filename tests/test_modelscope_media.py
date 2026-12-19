import unittest
from unittest.mock import patch

import image
import video
import apis


class FakeResponse:
    def __init__(self, payload=None, content=b"", headers=None):
        self._payload = payload or {}
        self.content = content
        self.headers = headers or {"Content-Type": "application/json"}
        self.status_code = 200
        self.text = ""

    def json(self):
        return self._payload


class ModelScopeImageTests(unittest.TestCase):
    def test_z_image_task_polls_and_downloads_result(self):
        responses = [
            FakeResponse({"task_id": "img-1"}),
            FakeResponse({"task_status": "SUCCEED", "output_images": ["https://cdn.example/image.png"]})
        ]
        with patch.object(image, "http", side_effect=responses), \
             patch.object(image, "check", side_effect=lambda r: r), \
             patch.object(image, "_download", return_value={"b64": "encoded", "mime": "image/png"}), \
             patch.object(image.time, "sleep"):
            rec = {"id": "test-modelscope", "key_env": "MODELSCOPE_TOKEN", "base_url": "https://api-inference.modelscope.ai", "model": "Tongyi-MAI/Z-Image-Turbo"}
            result = image.modelscope_image(rec, "cinematic African technology city", "16:9")
        self.assertEqual(result["mime"], "image/png")

    def test_z_image_rejects_image_edit_mode_not_supported_by_adapter(self):
        rec = {"id": "test-modelscope", "key_env": "MODELSCOPE_TOKEN", "base_url": "https://api-inference.modelscope.ai", "model": "Tongyi-MAI/Z-Image-Turbo"}
        with self.assertRaisesRegex(apis.Unsupported, "text-to-image only"):
            image.modelscope_image(rec, "edit this", "1:1", "data:image/png;base64,AAAA")

    def test_z_image_task_failure_is_reported(self):
        responses = [
            FakeResponse({"task_id": "img-2"}),
            FakeResponse({"task_status": "FAILED", "errors": "quota exhausted"})
        ]
        with patch.object(image, "http", side_effect=responses), \
             patch.object(image, "check", side_effect=lambda r: r):
            rec = {"id": "test-modelscope", "key_env": "MODELSCOPE_TOKEN", "base_url": "https://api-inference.modelscope.ai", "model": "Tongyi-MAI/Z-Image-Turbo"}
            with self.assertRaisesRegex(apis.ProviderError, "task failed"):
                image.modelscope_image(rec, "test", "1:1")


class ModelScopeVideoTests(unittest.TestCase):
    def test_wan_video_polls_downloads_and_returns_internal_media_url(self):
        mp4 = b"\x00\x00\x00\x18ftypmp42" + b"test-video"
        responses = [
            FakeResponse({"task_id": "vid-1", "status": "PENDING"}),
            FakeResponse({"task_status": "SUCCEED", "outputs": {"url": "https://cdn.example/movie.mp4"}}),
            FakeResponse(content=mp4, headers={"Content-Type": "video/mp4"})
        ]
        with patch.object(video, "http", side_effect=responses), \
             patch.object(video, "check", side_effect=lambda r: r), \
             patch.object(video, "tmp_put", return_value="stored-video"), \
             patch.object(video, "_poll", side_effect=lambda step, timeout, every: step()[1]):
            rec = {"id": "test-modelscope", "key_env": "MODELSCOPE_TOKEN", "base_url": "https://api-inference.modelscope.ai", "model": "muse/Wan2.2-T2V-A14B-FP8",
                   "extra": {"i2v_model": "muse/Wan2.2-I2V-A14B-FP8", "duration": 3}}
            job = {"public_base": "https://wonder.example"}
            url = video.modelscope_video(rec, "African future city cinematic shot", None, job)
        self.assertEqual(url, "https://wonder.example/media/tmp/stored-video")

    def test_wan_image_to_video_adds_reference_media(self):
        mp4 = b"\x00\x00\x00\x18ftypmp42" + b"test-video"
        responses = [
            FakeResponse({"task_id": "vid-2"}),
            FakeResponse({"task_status": "SUCCEED", "outputs": {"url": "https://cdn.example/clip.mp4"}}),
            FakeResponse(content=mp4, headers={"Content-Type": "video/mp4"})
        ]
        captured = {}
        def fake_http(method, url, **kwargs):
            if method == "POST":
                captured.update(kwargs.get("json") or {})
            return responses.pop(0)
        with patch.object(video, "http", side_effect=fake_http), \
             patch.object(video, "check", side_effect=lambda r: r), \
             patch.object(video, "tmp_put", return_value="stored-i2v"), \
             patch.object(video, "_poll", side_effect=lambda step, timeout, every: step()[1]):
            rec = {"id": "test-modelscope", "key_env": "MODELSCOPE_TOKEN", "base_url": "https://api-inference.modelscope.ai", "model": "muse/Wan2.2-T2V-A14B-FP8",
                   "extra": {"i2v_model": "muse/Wan2.2-I2V-A14B-FP8"}}
            video.modelscope_video(rec, "Animate the supplied reference image", "https://wonder.example/ref.png",
                                   {"public_base": "https://wonder.example"})
        self.assertEqual(captured["model"], "muse/Wan2.2-I2V-A14B-FP8")
        self.assertEqual(captured["media"][0]["url"], "https://wonder.example/ref.png")


if __name__ == "__main__":
    unittest.main()
