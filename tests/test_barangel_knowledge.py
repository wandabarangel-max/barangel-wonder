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
        self.assertEqual(data["barangel_the_king"]["canonical_title"], "barAngel the King")
        self.assertIn("Afro-rooted", data["barangel_the_king"]["visual_canon"]["direction"])
        self.assertIn("Wonder AI remains the homepage", data["wonder_ai_project"]["role"])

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

    def test_structured_project_and_visual_catalogues_are_available(self):
        root = Path(__file__).resolve().parents[1] / "data"
        projects = json.loads((root / "barangel_projects.json").read_text(encoding="utf-8"))
        visuals = json.loads((root / "visual_library.json").read_text(encoding="utf-8"))
        models = json.loads((root / "media_models.json").read_text(encoding="utf-8"))
        project_ids = {p["id"] for p in projects["projects"]}
        self.assertIn("SHAMAYIM-R1", project_ids)
        self.assertIn("BAIE-001", project_ids)
        self.assertIn("WONDER-AI-001", project_ids)
        self.assertIn("founder", {v["id"] for v in visuals["categories"]})
        self.assertTrue(any(m["id"] == "modelscope-wan-2-2" for m in models["video"]))
        self.assertTrue(any(m["id"] == "modelscope-z-image-turbo" for m in models["image"]))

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
        self.assertIn("BA-SH-001", prompt)
        self.assertIn("barAngel the King", prompt)
        self.assertIn("/api/barangel/visuals", prompt)


if __name__ == "__main__":
    unittest.main()
