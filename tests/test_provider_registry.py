"""Regression tests for additive provider-registry migrations."""
import unittest
from unittest.mock import patch

import apis


class ProviderRegistryMigrationTests(unittest.TestCase):
    def test_old_saved_registry_receives_missing_chat_image_video_and_stt_defaults(self):
        old = [{
            "id": "legacy-chat", "name": "Legacy chat", "type": "chat",
            "adapter": "openai_chat", "base_url": "https://example.com/v1",
            "model": "legacy", "key_env": "LEGACY_KEY", "enabled": False,
            "extra": {}, "note": "owner setting"
        }]
        with patch.object(apis.store, "read_json", return_value=old), \
             patch.object(apis.store, "gh_get_json", return_value=None):
            migrated = apis.registry()

        ids = {item["id"] for item in migrated}
        self.assertIn("legacy-chat", ids)
        self.assertIn("huggingface-chat", ids)
        self.assertIn("modelscope-image", ids)
        self.assertIn("modelscope-video", ids)
        self.assertIn("groq-stt", ids)

        legacy = next(item for item in migrated if item["id"] == "legacy-chat")
        self.assertFalse(legacy["enabled"])
        self.assertEqual(legacy["note"], "owner setting")

    def test_existing_provider_is_not_duplicated_or_overwritten(self):
        custom = {
            "id": "modelscope-image", "name": "My ModelScope image",
            "type": "image", "adapter": "modelscope_image",
            "base_url": "https://custom.example", "model": "custom/model",
            "key_env": "MY_MODELSCOPE_KEY", "enabled": False,
            "extra": {"custom": True}, "note": "custom configuration"
        }
        with patch.object(apis.store, "read_json", return_value=[custom]), \
             patch.object(apis.store, "gh_get_json", return_value=None):
            migrated = apis.registry()

        matches = [item for item in migrated if item["id"] == "modelscope-image"]
        self.assertEqual(len(matches), 1)
        self.assertEqual(matches[0]["base_url"], "https://custom.example")
        self.assertFalse(matches[0]["enabled"])
        self.assertEqual(matches[0]["extra"], {"custom": True})


    def test_media_capabilities_distinguish_text_and_reference_generation(self):
        image_text = {"type": "image", "adapter": "modelscope_image"}
        image_edit = {"type": "image", "adapter": "fal_image"}
        video_text = {"type": "video", "adapter": "agnes_video"}
        video_ref = {"type": "video", "adapter": "zai_video"}
        self.assertEqual(apis.capabilities(image_text), ["text-to-image"])
        self.assertEqual(apis.capabilities(image_edit), ["text-to-image", "image-to-image"])
        self.assertEqual(apis.capabilities(video_text), ["text-to-video", "image-to-video"])
        self.assertEqual(apis.capabilities(video_ref), ["text-to-video", "image-to-video"])

    def test_media_provider_ranking_uses_success_history_and_keeps_stable_ties(self):
        records = [{"id": "first"}, {"id": "second"}, {"id": "third"}]
        with patch.dict(apis.USAGE, {
            "first": {"ok": 1, "fail": 5, "last_error": "timeout"},
            "second": {"ok": 8, "fail": 1, "last_error": ""},
            "third": {"ok": 0, "fail": 0, "last_error": ""}
        }, clear=True):
            self.assertEqual([r["id"] for r in apis.rank_candidates(records)],
                             ["second", "third", "first"])
        with patch.dict(apis.USAGE, {}, clear=True):
            self.assertEqual(apis.rank_candidates(records), records)


    def test_kling_and_veo_video_engines_are_available_as_additive_defaults(self):
        with patch.object(apis.store, "read_json", return_value=None), \
             patch.object(apis.store, "gh_get_json", return_value=None):
            records = apis.registry()
        kling = next(item for item in records if item["id"] == "fal-kling-45")
        veo = next(item for item in records if item["id"] == "fal-veo-31-fast")
        self.assertEqual(kling["adapter"], "fal_video")
        self.assertEqual(kling["extra"]["max_duration"], 45)
        self.assertEqual(kling["extra"]["image_field"], "start_image_url")
        self.assertEqual(veo["extra"]["max_duration"], 8)
        self.assertEqual(apis.capabilities(kling), ["text-to-video", "image-to-video"])
        bigmodel = next(item for item in records if item["id"] == "bigmodel-cogvideox-flash")
        self.assertEqual(bigmodel["adapter"], "zai_video")
        self.assertEqual(bigmodel["key_env"], "BIGMODEL_KEY")
        self.assertEqual(apis.capabilities(bigmodel), ["text-to-video", "image-to-video"])


    def test_nano_banana_is_an_additive_image_and_edit_provider(self):
        with patch.object(apis.store, "read_json", return_value=None), \
             patch.object(apis.store, "gh_get_json", return_value=None):
            records = apis.registry()
        model = next(item for item in records if item["id"] == "fal-nano-banana-21")
        self.assertEqual(model["adapter"], "fal_queue_image")
        self.assertIn("image-to-image", apis.capabilities(model))
        self.assertEqual(model["extra"]["image_field"], "image_urls")


    def test_new_media_engines_migrate_without_resetting_existing_owner_settings(self):
        existing = [{"id": "fal-image", "name": "My custom FLUX", "type": "image",
                     "adapter": "fal_image", "base_url": "https://fal.run",
                     "model": "fal-ai/flux/schnell", "enabled": False, "extra": {}}]
        with patch.object(apis.store, "read_json", return_value=existing), \
             patch.object(apis.store, "gh_get_json", return_value=None):
            records = apis.registry()
        custom = next(item for item in records if item["id"] == "fal-image")
        self.assertFalse(custom["enabled"])
        self.assertEqual(custom["name"], "My custom FLUX")
        ids = {item["id"] for item in records}
        self.assertTrue({"fal-kling-45", "fal-veo-31-fast", "fal-nano-banana-21"}.issubset(ids))


if __name__ == "__main__":
    unittest.main()
