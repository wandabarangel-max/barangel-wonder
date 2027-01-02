import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import app as backend  # noqa: E402
import wonder_agent  # noqa: E402

SOURCES = [{"title": "A", "url": "https://example.org/a", "snippet": "s"}]


def reply(text):
    return {"reply": text, "provider": "Fake"}


class WonderAgentTests(unittest.TestCase):
    def run_agent(self, replies):
        with patch.object(wonder_agent.chat, "route_chat", side_effect=replies), \
             patch.object(wonder_agent.search, "quick", return_value=SOURCES):
            return list(wonder_agent.run("How does a pump work?"))

    def test_searches_delegates_and_helps(self):
        events = self.run_agent([
            reply('{"queries":["pumps"],"agents":[{"id":"ba-engineering","task":"explain"}]}'),
            reply("Impeller [1].\nHELP: ba-quality-reviewer: check it"),
            reply("Checked."), reply("Final answer [1].")])
        self.assertEqual([e["agent"] for e in events if e["type"] == "result"],
                         ["Engineering Design Agent", "Evidence & Quality Reviewer"])
        self.assertEqual(events[-1]["text"], "Final answer [1].")
        self.assertTrue(any(e["type"] == "sources" and e["sources"] for e in events))

    def test_unreadable_plan_uses_default_team(self):
        events = self.run_agent([reply("no json"), reply("r"), reply("q"), reply("done")])
        self.assertIn("Plan (default team)", [e.get("title") for e in events])

    def test_all_providers_down_is_reported_not_faked(self):
        events = self.run_agent(RuntimeError("down"))
        self.assertEqual(events[-1]["type"], "fail")
        self.assertFalse(any(e["type"] in ("result", "final") for e in events))

    def test_route_rejects_empty_task(self):
        response = backend.app.test_client().post("/api/agent/live", json={"task": ""})
        self.assertEqual(response.status_code, 400)
