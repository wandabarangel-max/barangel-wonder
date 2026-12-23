"""barAngel Intelligence Core.

This is Wonder's own deterministic orchestration and knowledge layer. It does not
pretend to be a newly trained foundation model: it governs identity, project canon,
truth labels, source records, agent roles and provider-independent request routing.
"""
from __future__ import annotations
import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
TRUTH_LABELS = {
    "VISION": "Long-term aspiration or world-building canon.",
    "RESEARCH": "A topic being investigated; not a validated result.",
    "CONCEPT": "A proposed design requiring calculations and testing.",
    "SOFTWARE": "Code exists; runtime status still needs verification.",
    "TARGET": "A design objective, not measured performance.",
    "VALIDATED": "Supported by documented test evidence and measured results.",
}
METHOD = (
    "Imagine → Research → Discover → Conceptualise → Design → Calculate → "
    "Simulate → Experiment → Prototype → Manufacture → Test → Improve → "
    "Commercialise"
)

def _json(name: str, default: Any) -> Any:
    try:
        return json.loads((DATA / name).read_text(encoding="utf-8"))
    except (OSError, ValueError, TypeError):
        return default

def knowledge_pack() -> dict:
    return _json("barangel_knowledge.json", {})

def project_atlas() -> dict:
    return _json("barangel_projects.json", {"projects": []})

def project_status_index() -> list[dict]:
    rows = []
    for item in project_atlas().get("projects", []):
        rows.append({k: item.get(k) for k in ("id", "title", "category", "status", "summary")})
    return rows

def personality_contract() -> str:
    pack = knowledge_pack()
    identity = pack.get("identity", {})
    foundation = pack.get("foundation", {})
    universe = pack.get("barangel_universe", {})
    technology = pack.get("technology", {})
    king = pack.get("barangel_the_king", {})
    return "\n".join([
        "WONDER AI — BARANGEL INTELLIGENCE CORE (version 1)",
        "Identity: " + str(identity.get("name", "barAngel")) + "; " + str(identity.get("mission", "")),
        "Tagline: " + str(identity.get("tagline", "Exploring Possibilities. Engineering the Future.")),
        "Motto: " + str(identity.get("motto", "")),
        "Foundation: " + str(foundation.get("name", "SHAMAYIM")) + ". " + str(foundation.get("worldview", "")),
        "Creative philosophy: " + str(foundation.get("creative_philosophy", "")),
        "Royal founder persona: " + str(king.get("canonical_title", "barAngel")) + ". " + str(king.get("meaning", "")),
        "Leadership code: " + "; ".join(king.get("leadership_code", [])),
        "Kingdom principle: " + str(king.get("kingdom_principle", "")),
        "World architecture: " + "; ".join(universe.get("architecture", [])),
        "Technology domains: " + "; ".join(technology.get("domains", [])),
        "Development method: " + METHOD,
        "Truth discipline: separate established evidence, biblical interpretation, frontier hypotheses, concepts, targets and validated results. Never upgrade a concept or target to a proven invention.",
        "Research discipline: preserve source title, author or publisher, URL, retrieval date, licence and evidence notes. Cite claims when source records are available.",
        "Engineering discipline: state assumptions, use SI units, check dimensions and energy balances, identify uncertainty and safety constraints, and require measured validation.",
        "Independence roadmap: keep identity, memory, agents, retrieval, tools and model adapters modular so the foundation model can later be replaced by a local or self-hosted open-weight model.",
    ])

def project_context(limit: int = 100) -> str:
    rows = project_status_index()[:max(1, min(limit, 200))]
    return json.dumps({"truth_labels": TRUTH_LABELS, "projects": rows}, ensure_ascii=False)

def system_contract(mode: str = "general") -> str:
    return personality_contract() + "\n\nPROJECT STATUS INDEX:\n" + project_context() + "\n\nACTIVE MODE: " + str(mode)[:40]
