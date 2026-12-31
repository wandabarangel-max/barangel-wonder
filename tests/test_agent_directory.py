from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class AgentDirectoryTests(unittest.TestCase):
    def test_agent_directory_is_searchable_and_includes_external_ai_homes(self):
        source = (ROOT / "agents.js").read_text(encoding="utf-8")
        self.assertIn('id="ag-search"', source)
        self.assertIn("filterDirectory(root,search.value)", source)
        self.assertIn("const AI_HOMES", source)
        for name in ("ChatGPT", "Claude", "Gemini", "Hugging Face", "OpenRouter", "Groq", "Ollama", "Cloudflare AI"):
            with self.subTest(name=name):
                self.assertIn("name:'" + name + "'", source)

    def test_language_design_agents_do_not_claim_unimplemented_compilers(self):
        source = (ROOT / "agents.js").read_text(encoding="utf-8")
        self.assertIn("Blood Language Architect", source)
        self.assertIn("barAngel Draft Architect", source)
        self.assertIn("Never claim a compiler or runtime exists until code is implemented and tested", source)
        self.assertIn("Separate the language design from any implemented CAD engine", source)

    def test_defensive_security_agent_is_scoped_to_authorised_work(self):
        front = (ROOT / "agents.js").read_text(encoding="utf-8")
        backend = (ROOT / "agent_engine.py").read_text(encoding="utf-8")
        self.assertIn("Defensive Security Engineer", front)
        self.assertIn("ba-defensive-security", backend)
        self.assertIn("explicit permission", backend)
        self.assertIn("non-destructive tests", backend)

    def test_agent_council_is_a_real_bounded_internal_handoff(self):
        ui = (ROOT / "agents.js").read_text(encoding="utf-8")
        backend = (ROOT / "agent_control.py").read_text(encoding="utf-8")
        self.assertIn("ag-council", ui)
        self.assertIn("BW.api('/api/chat'", ui)
        self.assertIn("Previous specialist hand-off", ui)
        self.assertIn("sequential_internal_agent_handoff", backend)
        self.assertIn("@auth.admin_required", backend)
        self.assertIn("@auth.rate(\"agent_council\", 3, 3600)", backend)
        self.assertIn("External AI homes were not contacted", backend)

    def test_external_ai_homes_are_opened_as_external_links(self):
        source = (ROOT / "agents.js").read_text(encoding="utf-8")
        self.assertIn('target="_blank" rel="noopener noreferrer">Open home', source)
        self.assertIn("Direct agent-to-agent messaging requires an authorised API or agent endpoint", source)


if __name__ == "__main__":
    unittest.main()
