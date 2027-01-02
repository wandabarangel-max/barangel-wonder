"""Bounded L3 intent routing and evidence stamping for Wonder AI.

This module is advisory: it selects a route and creates an auditable stamp, but it
does not execute tools, publish content, or make claims true.
"""
from __future__ import annotations

import re
from dataclasses import asdict, dataclass
from typing import Iterable

MAX_CHILDREN = 6
WALL_S = 90
TOKEN_CEIL = 40_000

ROUTES = {
    "cite": ("research", ("archivist",), "evidence with dates or no answer"),
    "compare": ("both_sides", ("cosmology",), "compare models and state separating tests"),
    "measure": ("energy", ("lab",), "quantitative claims require a measurement protocol"),
    "read": ("netbot", ("epistemes",), "public retrieval only; authentication stays with approved APIs"),
    "build": ("lab", ("sentinel",), "complete files or a reviewed diff"),
    "compute": ("kernel", (), "bounded computation with a trace"),
    "learn": ("tutor", ("research",), "one module with worked examples and recall cards"),
    "invent": ("patent", ("lab",), "prior art before novelty claims"),
    "publish": ("media", ("ledger",), "report quota and require confirmation"),
    "value": ("coin", ("epistemes",), "explain mechanism and custody without a recommendation"),
    "make": ("studio", ("media",), "state deliverables and estimated tier cost"),
    "believe": ("doctrine", ("epistemes",), "reason from the passage in context"),
    "audit": ("sentry", ("sentinel",), "return register evidence, not narrative"),
    "code_change": ("lab", ("sentinel",), "propose a patch through a pull request"),
}

_RULES = (
    ("code_change", ("patch", "pull request", "merge this", "change code")),
    ("compare", ("compare", " vs ", "flat earth", "plasma cosmology", "lenr")),
    ("measure", ("free energy", "ambient energy", "watt", "meter", "measure")),
    ("invent", ("patent", "prior art", "novelty")),
    ("publish", ("publish", "upload", "post this")),
    ("make", ("video", "reel", "film", "image generation", "make an image")),
    ("believe", ("prayer", "scripture", "doctrine", "bible passage")),
    ("audit", ("audit", "register", "security review")),
    ("value", ("price", "tokenomics", "token value", "valuation")),
    ("compute", ("compute", "calculate", "solve", "evaluate")),
    ("learn", ("teach", "explain", "lesson", "learn")),
    ("read", ("open url", "fetch", "http://", "https://", "read this page")),
    ("cite", ("cite", "source", "prove", "evidence", "reference")),
    ("build", ("build", "write code", "fix", "implement", "create a file")),
)


def intent_of(question: str) -> str:
    text = re.sub(r"\\s+", " ", str(question or "").casefold())
    for intent, terms in _RULES:
        if any(term in text for term in terms):
            return intent
    return "cite"


@dataclass(frozen=True)
class Route:
    intent: str
    primary: str
    children: tuple[str, ...]
    why: str
    budget_tokens: int
    wall_s: int
    needs_confirm: bool
    falsifier: str


def plan(question: str) -> dict:
    intent = intent_of(question)
    primary, children, why = ROUTES[intent]
    children = children[:MAX_CHILDREN]
    return asdict(Route(
        intent=intent, primary=primary, children=children, why=why,
        budget_tokens=min(TOKEN_CEIL, 8_000 * (1 + len(children))),
        wall_s=WALL_S,
        needs_confirm=intent in {"publish", "make"},
        falsifier="What observation or measurement would change this conclusion?",
    ))


def epistemes_stamp(claims: Iterable[dict] | None = None) -> list[dict]:
    """Normalize evidence metadata; missing provenance is explicitly unverified."""
    stamped = []
    for item in claims or ():
        if not isinstance(item, dict):
            continue
        kind = str(item.get("kind") or "UNVERIFIED").upper()
        if kind not in {"OBSERVED", "DERIVED", "INFERRED", "UNVERIFIED", "CONTESTED"}:
            kind = "UNVERIFIED"
        stamped.append({
            "claim": str(item.get("claim") or "unspecified claim")[:1200],
            "kind": kind,
            "url": str(item.get("url") or "none")[:1200],
            "source_date": str(item.get("source_date") or "none")[:80],
        })
    return stamped or [{
        "claim": "whole answer", "kind": "UNVERIFIED",
        "url": "none", "source_date": "none",
    }]


def stamp_text(draft: str, claims: Iterable[dict] | None = None) -> str:
    """Attach a machine-readable evidence footer to a draft."""
    import json
    body = str(draft or "").rstrip()
    footer = json.dumps(epistemes_stamp(claims), ensure_ascii=False, separators=(",", ":"))
    return (body + "\\n\\n--- epistemes ---\\n" + footer)[-60_000:]
