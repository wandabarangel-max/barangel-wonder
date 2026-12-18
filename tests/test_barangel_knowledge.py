import json
import unittest
from pathlib import Path

import prompts


class BarAngelKnowledgeTests(unittest.TestCase):
    def test_curated_knowledge_pack_is_valid_and_complete(self):
        path = Path(__file__).resolve().parents[1] / "data" / "barangel_knowledge.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        self.assertIn("barAngel", data["identity"]["name"])
        self.assertIn("SHAMAYIM", data["barangel_universe"]["canonical_identity"])
        self.assertIn("Engineer", data["virtual_university"]["three_tiers"])
        self.assertIn("Technologist", data["virtual_university"]["three_tiers"])
        self.assertIn("Technician", data["virtual_university"]["three_tiers"])

    def test_technology_subjects_have_explanations_and_specialist_routes(self):
        path = Path(__file__).resolve().parents[1] / "data" / "technology.json"
        subjects = json.loads(path.read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(subjects), 10)
        for subject in subjects:
            self.assertTrue(subject.get("title"))
            self.assertTrue(subject.get("text"))
            self.assertTrue(subject.get("detail"))
            self.assertTrue(subject.get("slot"))
            self.assertIn(subject.get("bot"), {"innovation-scout", "engineer-tutor", "technologist-tutor", "technician-tutor", "resource-scout", "source-analyst"})

    def test_chat_prompt_requires_clear_formatting_and_real_media_sources(self):
        prompt = prompts.build("general")
        self.assertIn("OUTPUT AND CHAT DISPLAY CONTRACT", prompt)
        self.assertIn("MEDIA AND LINKS", prompt)
        self.assertIn("Never invent image URLs", prompt)
        self.assertIn("tables only for genuine comparisons", prompt)

    def test_wonder_ai_system_prompt_loads_barangel_knowledge(self):
        prompt = prompts.build("general")
        self.assertIn("BARANGEL PROJECT, KINGDOM, UNIVERSE AND VIRTUAL UNIVERSITY KNOWLEDGE", prompt)
        self.assertIn("SHAMAYIM R1", prompt)
        self.assertIn("BARANGEL CONCEPT", prompt)
        self.assertIn("Technologist", prompt)


if __name__ == "__main__":
    unittest.main()
