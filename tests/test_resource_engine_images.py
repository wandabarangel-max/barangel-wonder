import unittest
from unittest.mock import patch

import wonder_resource_engine as engine


class OpenImageDiscoveryTests(unittest.TestCase):
    def test_openverse_results_keep_original_attribution_and_license(self):
        payload = {"results": [{
            "id": "image-1",
            "title": "Workshop gear assembly",
            "foreign_landing_url": "https://example.org/gear-photo",
            "url": "https://cdn.example.org/gear.jpg",
            "thumbnail": "https://cdn.example.org/gear-thumb.jpg",
            "creator": "A Maker",
            "license": "by",
            "license_version": "4.0",
            "license_url": "https://creativecommons.org/licenses/by/4.0/",
            "attribution": "Workshop gear assembly by A Maker, CC BY 4.0",
            "provider": "example",
            "source": "example-photos"
        }]}
        class Response:
            def json(self):
                return payload

        with patch.object(engine, "_get", return_value=Response()):
            rows = engine.openverse_images("gear assembly", 5)

        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["kind"], "image")
        self.assertEqual(rows[0]["source"], "openverse")
        self.assertEqual(rows[0]["url"], "https://example.org/gear-photo")
        self.assertEqual(rows[0]["thumb"], "https://cdn.example.org/gear-thumb.jpg")
        self.assertEqual(rows[0]["license"], "by")
        self.assertIn("A Maker", rows[0]["attribution"])

    def test_image_search_falls_back_to_wikimedia_when_openverse_fails(self):
        fallback = [{"source": "images", "kind": "image",
                     "url": "https://commons.wikimedia.org/wiki/File:Gear.jpg"}]
        with patch.object(engine, "openverse_images", side_effect=RuntimeError("Openverse unavailable")), \
             patch.object(engine, "commons_images", return_value=fallback):
            rows = engine.image_search("gear assembly", 5)
        self.assertEqual(rows, fallback)

    def test_direct_vimeo_video_results_receive_an_embed_url(self):
        rows = [
            {"source": "vimeo", "kind": "video", "url": "https://vimeo.com/123456789",
             "title": "Workshop demonstration"},
            {"source": "vimeo", "kind": "source_search", "url": "https://vimeo.com/search?q=workshop",
             "title": "Vimeo search"}
        ]
        with patch.object(engine, "site_search", return_value=rows):
            found = engine.vimeo("workshop", 5)
        self.assertEqual(found[0]["embed_url"], "https://player.vimeo.com/video/123456789")
        self.assertNotIn("embed_url", found[1])

    def test_all_source_image_search_uses_resilient_image_router(self):
        self.assertIs(engine.SOURCES["images"], engine.image_search)
        self.assertTrue(callable(engine.openverse_images))
        self.assertTrue(callable(engine.commons_images))


if __name__ == "__main__":
    unittest.main()
