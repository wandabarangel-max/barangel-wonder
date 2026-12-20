import unittest
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import agent_engine
import barangel_core
import source_engine


class BarAngelCoreTests(unittest.TestCase):
    def test_personality_contract_contains_barangel_identity(self):
        text = barangel_core.personality_contract()
        self.assertIn("barAngel", text)
        self.assertIn("SHAMAYIM", text)
        self.assertIn("Development method", text)

    def test_project_index_has_truth_status(self):
        index = barangel_core.project_status_index()
        self.assertIsInstance(index, list)
        self.assertTrue(index)
        self.assertIn("status", index[0])

    def test_built_in_agents_are_defined(self):
        ids = {item["id"] for item in agent_engine.BUILT_INS}
        self.assertIn("ba-chief-architect", ids)
        self.assertIn("ba-model-lab", ids)
        self.assertIn("ba-quality-reviewer", ids)

    def test_source_normalisation_does_not_invent_license_or_date(self):
        row = source_engine.normalise({"title": "Test", "url": "https://example.org/a"})
        self.assertEqual(row["title"], "Test")
        self.assertEqual(row["source"], "example.org")
        self.assertIsNone(row["licence"])
        self.assertIsNone(row["published_at"])
        self.assertTrue(row["retrieved_at"])


if __name__ == "__main__":
    unittest.main()
