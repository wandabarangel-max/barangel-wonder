import unittest

import media


class MediaValidationTests(unittest.TestCase):
    def test_requires_two_clips(self):
        with self.assertRaisesRegex(ValueError, "between 2 and 6"):
            media.compose_mp4([("one.mp4", b"clip")])

    def test_rejects_unsupported_file_type(self):
        with self.assertRaisesRegex(ValueError, "Use MP4"):
            media.compose_mp4([("one.txt", b"a"), ("two.mp4", b"b")])

    def test_rejects_oversized_upload(self):
        with self.assertRaisesRegex(ValueError, "26 MB"):
            media.compose_mp4([("one.mp4", b"a" * (13 * 1024 * 1024)),
                               ("two.mp4", b"b" * (14 * 1024 * 1024))])


    def test_concat_manifest_uses_real_newlines(self):
        from unittest.mock import patch

        def fake_ffmpeg(command, **kwargs):
            listing = command[command.index("-i") + 1]
            with open(listing, encoding="utf-8") as source:
                manifest = source.read()
            self.assertEqual(manifest.count("\\n"), 2)
            self.assertTrue(manifest.endswith("\\n"))
            self.assertNotIn("\\\\n", manifest)
            with open(command[-1], "wb") as output:
                output.write(b"fake-mp4")

        with patch("media.imageio_ffmpeg.get_ffmpeg_exe", return_value="ffmpeg"), \\
             patch("media.subprocess.run", side_effect=fake_ffmpeg):
            result = media.compose_mp4([("one.mp4", b"one"), ("two.mp4", b"two")])
        self.assertEqual(result, b"fake-mp4")


if __name__ == "__main__":
    unittest.main()
