"""Unit tests for persistent learning library and bot memory."""
import os
import tempfile
import unittest
import uuid
from pathlib import Path

os.environ["LEARNING_DB_PATH"] = str(Path(tempfile.gettempdir()) / ("barangel-learning-test-" + uuid.uuid4().hex + ".sqlite3"))

import learning_memory


class LearningMemoryTests(unittest.TestCase):
    def setUp(self):
        self.owner = str(uuid.uuid4())

    def test_saved_youtube_resource_keeps_playback_id(self):
        item = learning_memory.save_resource(self.owner, {
            "source": "youtube", "id": "abcdefghijk",
            "title": "Engineering lesson", "url": "https://www.youtube.com/watch?v=abcdefghijk"
        }, "Mechanical Engineering")
        self.assertEqual(item["id"], "abcdefghijk")
        self.assertEqual(item["libraryId"], "youtube:abcdefghijk")
        self.assertEqual(item["kind"], "video")
        self.assertEqual(len(learning_memory.list_resources(self.owner)), 1)

    def test_bot_memory_can_be_recalled_and_updated(self):
        learning_memory.remember(self.owner, "study-tutor", "Thermodynamics",
                                 "Start with the system boundary and first law.")
        memories = learning_memory.recall(self.owner, bot="study-tutor")
        self.assertEqual(memories[0]["topic"], "Thermodynamics")
        self.assertIn("first law", memories[0]["note"])
        learning_memory.remember(self.owner, "study-tutor", "Thermodynamics",
                                 "Include units and sign convention.")
        self.assertEqual(len(learning_memory.recall(self.owner, bot="study-tutor")), 1)

    def test_resource_delete_is_scoped_to_owner(self):
        item = learning_memory.save_resource(self.owner, {
            "source": "papers", "title": "Open paper",
            "url": "https://example.org/paper"
        })
        other_owner = str(uuid.uuid4())
        self.assertFalse(learning_memory.delete_resource(other_owner, item["libraryId"]))
        self.assertTrue(learning_memory.delete_resource(self.owner, item["libraryId"]))
        self.assertEqual(learning_memory.list_resources(self.owner), [])


if __name__ == "__main__":
    unittest.main()
