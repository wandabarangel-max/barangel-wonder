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


if __name__ == "__main__":
    unittest.main()
