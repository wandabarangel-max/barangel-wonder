"""Regression tests for the remote GPU worker's standard-library dependencies."""
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch, Mock

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("wonder_gpu_worker", ROOT / "gpu-worker" / "worker.py")
WORKER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(WORKER)


class GPUWorkerTests(unittest.TestCase):
    def test_worker_imports_subprocess_for_video_compression(self):
        self.assertTrue(hasattr(WORKER, "subprocess"))

    def test_compression_falls_back_to_original_when_ffmpeg_fails(self):
        import tempfile
        with tempfile.TemporaryDirectory() as folder:
            source = Path(folder) / "source.mp4"
            source.write_bytes(b"source-video")
            fake_ffmpeg = Mock(returncode=1, stderr="codec unavailable", stdout="")
            with patch("imageio_ffmpeg.get_ffmpeg_exe", return_value="/usr/bin/ffmpeg"):
                with patch.object(WORKER.subprocess, "run", return_value=fake_ffmpeg):
                    self.assertEqual(WORKER.compress_video(source), source)


if __name__ == "__main__":
    unittest.main()
