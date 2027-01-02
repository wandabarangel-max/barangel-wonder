import importlib.util
import pathlib
import subprocess
import sys
import unittest

SCRIPT = pathlib.Path(__file__).resolve().parents[1] / "scripts" / "barangel_wonder.py"

class WonderV6ReferenceTests(unittest.TestCase):
    def test_standalone_selftest(self):
        result = subprocess.run(
            [sys.executable, str(SCRIPT), "selftest"],
            check=True, capture_output=True, text=True, timeout=20,
        )
        self.assertIn("OK: 40 checks passed", result.stdout)

    def test_doctrine_route_precedes_generic_explain(self):
        spec = importlib.util.spec_from_file_location("wonder_v6_reference", SCRIPT)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        self.assertEqual(module.intent_of("explain this scripture passage"), "believe")

    def test_every_specialist_prompt_is_present(self):
        spec = importlib.util.spec_from_file_location("wonder_v6_reference", SCRIPT)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        self.assertEqual(len(module.PROMPTS), 20)
        for name in module.PROMPTS:
            self.assertTrue(module.system_for(name).strip())

    def test_l2_collector_enforces_exact_https_hosts(self):
        spec = importlib.util.spec_from_file_location("wonder_v6_reference", SCRIPT)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        c = module.Collector()
        self.assertTrue(c.allowed("https://archive.org/details/example"))
        self.assertFalse(c.allowed("http://archive.org/details/example"))
        self.assertFalse(c.allowed("https://evilarchive.org/"))
        self.assertFalse(c.allowed("https://user:pass@archive.org/"))
        self.assertFalse(c.allowed("https://sub.archive.org/"))

    def test_l2_collector_deduplicates_canonical_urls(self):
        spec = importlib.util.spec_from_file_location("wonder_v6_reference", SCRIPT)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        c = module.Collector()
        c.seen.add(c.canon("https://archive.org/details/example"))
        self.assertEqual(c.get("https://archive.org/details/example/"), {
            "url": "https://archive.org/details/example/", "status": "DUPLICATE"
        })
        self.assertEqual(c.get("https://not-allowed.example/")["status"], "BLOCKED_EGRESS")

if __name__ == "__main__":
    unittest.main()
