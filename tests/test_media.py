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


if __name__ == "__main__":
    unittest.main()
