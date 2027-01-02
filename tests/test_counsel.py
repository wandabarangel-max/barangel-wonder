import json
import unittest

import counsel


class CounselTests(unittest.TestCase):
    def test_specific_patch_routes_to_code_change(self):
        self.assertEqual(counsel.intent_of("patch the chat route"), "code_change")

    def test_compare_precedes_generic_evidence(self):
        self.assertEqual(counsel.intent_of("compare the evidence for two models"), "compare")

    def test_measure_route(self):
        self.assertEqual(counsel.plan("measure free energy output in watts")["primary"], "energy")

    def test_child_and_token_limits(self):
        route = counsel.plan("teach me thermodynamics")
        self.assertLessEqual(len(route["children"]), counsel.MAX_CHILDREN)
        self.assertLessEqual(route["budget_tokens"], counsel.TOKEN_CEIL)

    def test_publish_requires_confirmation(self):
        self.assertTrue(counsel.plan("publish this video")["needs_confirm"])

    def test_stamp_always_exists_and_marks_missing_evidence(self):
        stamp = counsel.epistemes_stamp([])
        self.assertEqual(stamp[0]["kind"], "UNVERIFIED")
        encoded = counsel.stamp_text("answer").split("--- epistemes ---\\n", 1)[1]
        self.assertEqual(json.loads(encoded), stamp)

    def test_invalid_kind_is_downgraded(self):
        self.assertEqual(
            counsel.epistemes_stamp([{"claim": "x", "kind": "CERTAIN"}])[0]["kind"],
            "UNVERIFIED",
        )


if __name__ == "__main__":
    unittest.main()
