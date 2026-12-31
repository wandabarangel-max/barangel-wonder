"""Online barAngel agent control for Wonder AI.

The AI SDK for Python provides the agent/tool loop. Research results are staged
on a separate GitHub branch; publishing to the public learning catalogue always
requires an explicit Admin approval action.
"""
from __future__ import annotations

import asyncio
import base64
import contextvars
import hashlib
import hmac
from importlib.metadata import PackageNotFoundError, version as package_version
import json
import os
import re
import sys
import threading
from datetime import datetime, timezone
from urllib.parse import quote

import requests
from flask import Blueprint, jsonify, request

import auth
import store
import agent_engine

try:
    import ai
except Exception:  # Optional at import time so the rest of Wonder remains available.
    ai = None

bp = Blueprint("wonder_agent_control", __name__)
STAGING_BRANCH = "wonder-agent-staging"
STAGING_PATH = "data/agent_content_staging.json"
DEFAULT_MODEL = "nvidia/nemotron-3.5-lightning-free"
_RUN_STATE = contextvars.ContextVar("wonder_agent_run_state", default=None)
MAX_SEARCH_CALLS = 3
MAX_RESULTS_PER_SEARCH = 8
SAFETY_BLOCKLIST = ("weapon", "explosive", "self-harm", "suicide", "dangerous chemical", "drug", "gambling", "dangerous stunt")
_GATEWAY_ENV_LOCK = threading.RLock()


def _now():
    return datetime.now(timezone.utc).isoformat()


def _github_conf():
    return store.gh_conf()


def _github_headers(token):
    return {
        "Authorization": "Bearer " + token,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "barAngel-Wonder-Agent",
    }


def _ensure_staging_branch(token, repo, default_branch):
    base = "https://api.github.com/repos/" + repo
    headers = _github_headers(token)
    ref_url = base + "/git/ref/heads/" + quote(STAGING_BRANCH, safe="/")
    response = requests.get(ref_url, headers=headers, timeout=15)
    if response.status_code == 200:
        return
    if response.status_code != 404:
        response.raise_for_status()
    main_ref = requests.get(
        base + "/git/ref/heads/" + quote(default_branch, safe="/"),
        headers=headers, timeout=15
    )
    main_ref.raise_for_status()
    sha = main_ref.json()["object"]["sha"]
    created = requests.post(
        base + "/git/refs",
        headers=headers,
        json={"ref": "refs/heads/" + STAGING_BRANCH, "sha": sha},
        timeout=20,
    )
    if created.status_code not in (200, 201, 422):
        created.raise_for_status()


def _github_read_json(token, repo, path, branch, default):
    response = requests.get(
        "https://api.github.com/repos/" + repo + "/contents/" + quote(path, safe="/"),
        headers=_github_headers(token),
        params={"ref": branch},
        timeout=20,
    )
    if response.status_code == 404:
        return default, None
    response.raise_for_status()
    payload = response.json()
    raw = base64.b64decode(payload.get("content", "")).decode("utf-8")
    return json.loads(raw), payload.get("sha")


def _github_write_json(token, repo, path, branch, value, message):
    _, sha = _github_read_json(token, repo, path, branch, [])
    body = {
        "message": message,
        "content": base64.b64encode(
            json.dumps(value, ensure_ascii=False, indent=2).encode("utf-8")
        ).decode("ascii"),
        "branch": branch,
    }
    if sha:
        body["sha"] = sha
    response = requests.put(
        "https://api.github.com/repos/" + repo + "/contents/" + quote(path, safe="/"),
        headers=_github_headers(token),
        json=body,
        timeout=30,
    )
    response.raise_for_status()
    return response.json()


def _read_candidates():
    conf = _github_conf()
    if not conf:
        local = store.read_json("agent-content-staging.json", [])
        return local if isinstance(local, list) else []
    token, repo, default_branch = conf
    _ensure_staging_branch(token, repo, default_branch)
    rows, _ = _github_read_json(token, repo, STAGING_PATH, STAGING_BRANCH, [])
    return rows if isinstance(rows, list) else []


def _write_candidates(rows):
    conf = _github_conf()
    if not conf:
        store.write_json("agent-content-staging.json", rows)
        return {"ok": True, "persistent": False, "store": "temporary backend cache"}
    token, repo, default_branch = conf
    _ensure_staging_branch(token, repo, default_branch)
    _github_write_json(
        token, repo, STAGING_PATH, STAGING_BRANCH, rows,
        "Wonder AI agents: update reviewed content staging queue",
    )
    return {"ok": True, "persistent": True, "store": STAGING_BRANCH}


def _normalise_candidate(item, topic, agent_name, discipline="Engineering & STEM"):
    url = str(item.get("url") or "").strip()[:1600]
    if not url.startswith("https://"):
        return None
    title = str(item.get("title") or "Untitled learning resource").strip()[:240]
    digest = hashlib.sha256(url.lower().encode("utf-8")).hexdigest()[:18]
    return {
        "id": "candidate-" + digest,
        "title": title,
        "url": url,
        "snippet": str(item.get("snippet") or "")[:900],
        "source": str(item.get("source") or "unknown")[:120],
        "publisher": str(item.get("publisher") or "")[:240],
        "author": str(item.get("author") or "")[:180],
        "published_at": item.get("published_at"),
        "retrieved_at": item.get("retrieved_at") or _now(),
        "licence": item.get("licence"),
        "evidence_type": str(item.get("evidence_type") or "web_result")[:80],
        "topic": str(topic or "")[:240],
        "discipline": str(discipline or "Engineering & STEM")[:100],
        "agent": agent_name,
        "status": "pending_review",
        "review_note": "Check the original publisher, current access conditions, accuracy and reuse terms before approval.",
        "created_at": _now(),
    }


def _make_search_tool():
    if ai is None:
        raise RuntimeError("The Vercel AI SDK for Python is not installed.")

    @ai.tool
    async def search_open_learning_resources(query: str) -> list[dict]:
        """Search public learning, engineering, STEM, AI and research sources.

        Return source metadata and short snippets only. Do not copy full books,
        articles, course materials or videos into Wonder.
        """
        state = _RUN_STATE.get()
        if state is None:
            return []
        if state["search_calls"] >= MAX_SEARCH_CALLS:
            return [{"error": "Search-call limit reached for this run."}]
        state["search_calls"] += 1
        try:
            import source_engine
            found = await asyncio.to_thread(
                source_engine.quick, str(query)[:240], MAX_RESULTS_PER_SEARCH
            )
        except Exception as exc:
            state["errors"].append(str(exc)[:180])
            return []
        safe_rows = []
        for row in found[:MAX_RESULTS_PER_SEARCH]:
            if not isinstance(row, dict):
                continue
            safe = {
                "title": str(row.get("title") or "")[:240],
                "url": str(row.get("url") or "")[:1600],
                "snippet": str(row.get("snippet") or "")[:450],
                "source": str(row.get("source") or "")[:100],
                "publisher": str(row.get("publisher") or "")[:180],
                "published_at": row.get("published_at"),
                "licence": row.get("licence"),
                "evidence_type": str(row.get("evidence_type") or "web_result")[:80],
            }
            safety_text = " ".join((safe["title"], safe["snippet"], safe["url"])).lower()
            if any(term in safety_text for term in SAFETY_BLOCKLIST):
                continue
            if safe["url"].startswith("https://"):
                safe_rows.append(safe)
                state["results"].append(safe)
        return safe_rows

    return search_open_learning_resources


def _run_sdk_agent(topic, discipline, oidc_token=None, agent_id="ba-research-intelligence"):
    if ai is None:
        raise RuntimeError(
            "The Vercel AI SDK for Python is not installed in this deployment yet."
        )
    model_id = os.environ.get("WONDER_AGENT_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL
    selected_agent = agent_engine.compose_agent(agent_id) or agent_engine.compose_agent("ba-research-intelligence")
    agent_name = selected_agent.get("name", "Research Intelligence")
    state = {"results": [], "errors": [], "search_calls": 0}
    token = _RUN_STATE.set(state)

    async def run():
        instructions = (
            "You are " + agent_name + ", a specialist agent inside barAngel Wonder. "
            "Your specialist role: " + selected_agent.get("role", "") + " "
            "Apply this specialist direction: " + selected_agent.get("prompt", "")[:2500] + " "
            "You are also operating as a research-capable agent for this task. "
            "Search for useful public learning resources related to the user's topic. "
            "Prioritise mechanical engineering, automotive systems, fabrication, "
            "manufacturing, energy, robotics, CAD, practical craft and hands-on projects; "
            "also include mathematics, physics, chemistry, biology, earth and water "
            "science, computing, AI and other STEM subjects. Use varied publishers and "
            "platforms rather than promoting one channel. Include African researchers, "
            "makers and institutions when relevant. Unconventional, historical, faith-"
            "related or frontier claims may be explored, but label their evidence status "
            "and do not present speculation as established engineering. Use the "
            "search_open_learning_resources tool for source discovery. Compare relevance, "
            "practical value, level, source quality and available licence metadata. "
            "Return a concise research report with the strongest links and limitations. "
            "Exclude results about weapons, explosives, dangerous substances, self-harm, gambling or dangerous stunts. Do not copy copyrighted works. Do not publish, edit site settings, or claim "
            "that a source is verified when the supplied metadata is insufficient. "
            "Only use public resource metadata; do not request or disclose private data."
        )
        agent = ai.Agent(tools=[_make_search_tool()])
        model = ai.get_model(model_id)
        messages = [
            ai.system_message(instructions),
            ai.user_message(
                "Research topic: " + str(topic)[:500] +
                "\nPriority discipline: " + str(discipline)[:100] +
                "\nSelected specialist: " + agent_name +
                "\nSearch several useful source types and report what should be reviewed."
            ),
        ]
        chunks = []
        async with agent.run(model, messages) as stream:
            async for event in stream:
                text_delta = getattr(ai.events, "TextDelta", None)
                if text_delta and isinstance(event, text_delta):
                    chunks.append(getattr(event, "chunk", ""))
        return "".join(chunks)

    try:
        # Python's Vercel OIDC integration reads VERCEL_OIDC_TOKEN. Vercel
        # supplies the current token in the incoming request header, so bridge
        # it for this call only and serialize the short critical section.
        with _GATEWAY_ENV_LOCK:
            previous_token = os.environ.get("VERCEL_OIDC_TOKEN")
            if oidc_token and not os.environ.get("AI_GATEWAY_API_KEY"):
                os.environ["VERCEL_OIDC_TOKEN"] = oidc_token
            try:
                report = asyncio.run(run())
            finally:
                if previous_token is None:
                    os.environ.pop("VERCEL_OIDC_TOKEN", None)
                else:
                    os.environ["VERCEL_OIDC_TOKEN"] = previous_token
    finally:
        _RUN_STATE.reset(token)

    # If the model did not call its search tool, do one bounded retrieval pass so
    # the owner still receives real candidate links rather than invented resources.
    if not state["results"]:
        try:
            import source_engine
            state["results"] = source_engine.quick(str(topic)[:240], MAX_RESULTS_PER_SEARCH)
        except Exception as exc:
            state["errors"].append(str(exc)[:180])
    return {
        "report": report[:12000],
        "model": model_id,
        "agent_id": selected_agent.get("id", "ba-research-intelligence"),
        "agent_name": agent_name,
        "results": state["results"],
        "search_calls": state["search_calls"],
        "source_errors": state["errors"][:5],
    }


def _publishable_row(candidate):
    url = candidate.get("url", "")
    source = candidate.get("source") or "Public source"
    publisher = candidate.get("publisher") or source
    discipline = str(candidate.get("discipline") or "Engineering & Craft")
    topic = str(candidate.get("topic") or "").lower()
    if discipline == "Engineering & STEM":
        if any(x in topic for x in ("ai", "python", "computer", "robot", "stem")):
            discipline = "AI & Computing"
        elif any(x in topic for x in ("bible", "scripture", "craft heritage")):
            discipline = "Bible & Engineering"
        elif any(x in topic for x in ("biology", "earth", "water", "space")):
            discipline = "Life & Earth Sciences"
    return {
        "id": candidate["id"],
        "title": candidate.get("title") or "Learning resource",
        "category": "Agent-reviewed candidates",
        "kind": candidate.get("evidence_type") or "Learning resource",
        "url": url,
        "description": candidate.get("snippet") or "Open the publisher's original resource for details.",
        "topics": [candidate.get("topic") or "engineering", source],
        "access": "Access conditions vary; check the publisher's page.",
        "provider": publisher,
        "embed": "website",
        "discipline": discipline,
        "licence_note": candidate.get("licence") or "Licence not supplied by the search index; verify publisher terms.",
        "reviewed_by": "barAngel Wonder Admin",
    }


@bp.post("/api/admin/agent-control/collaborate")
@auth.admin_required
@auth.rate("agent_council", 3, 3600)
def agent_control_collaborate():
    """Run a bounded internal specialist-agent council with shared, auditable context."""
    data = request.get_json(silent=True) or {}
    topic = re.sub(r"\s+", " ", str(data.get("topic") or "")).strip()[:500]
    discipline = re.sub(r"\s+", " ", str(data.get("discipline") or "Engineering & STEM")).strip()[:100]
    requested = data.get("agent_ids")
    if not isinstance(requested, list):
        requested = ["ba-research-intelligence", "ba-engineering", "ba-quality-reviewer"]
    agent_ids = []
    for value in requested[:3]:
        agent_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(value))[:100]
        if agent_id and agent_id not in agent_ids and agent_engine.compose_agent(agent_id):
            agent_ids.append(agent_id)
    if len(topic) < 3:
        return jsonify(ok=False, error="Enter a topic of at least three characters."), 400
    if not agent_ids:
        return jsonify(ok=False, error="Choose at least one available specialist agent."), 400
    reports, sources = [], []
    context = topic
    try:
        for agent_id in agent_ids:
            result = _run_sdk_agent(
                context[:6500], discipline,
                request.headers.get("x-vercel-oidc-token"), agent_id
            )
            reports.append({
                "agent_id": result.get("agent_id", agent_id),
                "agent_name": result.get("agent_name", agent_id),
                "model": result.get("model"),
                "report": result.get("report", "")[:8000],
                "search_calls": result.get("search_calls", 0),
            })
            for item in result.get("results", []):
                if isinstance(item, dict) and item.get("url") and item["url"] not in {x.get("url") for x in sources}:
                    sources.append(item)
            # Each next specialist receives the previous report as an explicit
            # hand-off. This is internal Wonder agent collaboration, not a claim
            # that external ChatGPT/Claude/Gemini accounts have been connected.
            context = (
                "Original task: " + topic +
                "\n\nPrevious specialist hand-off from " +
                result.get("agent_name", agent_id) + ":\n" +
                result.get("report", "")[:4500] +
                "\n\nReview the hand-off, identify gaps, and add your specialist contribution."
            )
        return jsonify(
            ok=True, topic=topic, discipline=discipline,
            collaboration="sequential_internal_agent_handoff",
            reports=reports, sources=sources[:24],
            note="Wonder specialist agents exchanged bounded hand-off reports. External AI homes were not contacted."
        )
    except Exception as exc:
        message = str(exc)
        if any(code in message for code in ("401", "403", "429")):
            message = "The configured AI Gateway model is unavailable or rate-limited. Retry later."
        return jsonify(ok=False, error=message[:500], partial_reports=reports), 502


def _run_free_research_agent(topic, discipline, agent_id="ba-gpu-orchestrator"):
    """Use the existing configured free-provider router when Vercel AI Gateway is unavailable."""
    import source_engine
    import chat
    rows = source_engine.quick(str(topic)[:240], MAX_RESULTS_PER_SEARCH)
    rows = [row for row in (rows or []) if isinstance(row, dict) and str(row.get("url") or "").startswith("https://")]
    evidence = []
    for index, row in enumerate(rows[:MAX_RESULTS_PER_SEARCH], 1):
        evidence.append(
            f"[{index}] {str(row.get('title') or 'Untitled')[:220]} | "
            f"{str(row.get('source') or 'public web')[:100]} | "
            f"{str(row.get('url') or '')[:1200]}\n"
            f"{str(row.get('snippet') or '')[:600]}"
        )
    selected = agent_engine.compose_agent(agent_id) or agent_engine.compose_agent("ba-research-intelligence")
    name = selected.get("name", "Free GPU Orchestrator")
    prompt = (
        "You are " + name + " inside Wonder AI. Research the requested AI video, image and GPU resources. "
        "Use only the supplied public search metadata for factual claims. Identify the official provider, "
        "open-weight model options, actual free-tier limits, queue/runtime constraints, API availability, "
        "hardware, licence, and whether a route can be integrated into Wonder. Never describe a quota-limited "
        "demo as unlimited or a paid service as free. Return a concise evidence-led report with source links, "
        "limitations and recommendations for human review. Do not copy full copyrighted works.\n\n"
        "Topic: " + str(topic)[:500] + "\nPriority discipline: " + str(discipline)[:100] +
        "\n\nPublic search metadata:\n" + ("\n\n".join(evidence) if evidence else "No search results were returned.")
    )
    response = chat.route_chat(
        messages=[{"role": "user", "content": prompt}],
        mode="research",
        agent={"id": agent_id, "name": name,
               "instructions": "Be evidence-led, preserve uncertainty, and do not claim untested integrations work."},
        web=False, max_tokens=1600, temperature=0.2,
    )
    return {
        "report": response.get("reply", ""),
        "model": response.get("model"),
        "agent_id": agent_id,
        "agent_name": name,
        "results": rows,
        "search_calls": 1,
        "source_errors": [],
        "provider": response.get("provider"),
    }


@bp.get("/api/cron/agent-discovery")
def agent_discovery_cron():
    """Scheduled, bounded research scout. It stages metadata for human review; it never publishes."""
    secret = (os.environ.get("AGENT_CRON_SECRET") or os.environ.get("CRON_SECRET") or "").strip()
    supplied = request.headers.get("Authorization", "")
    if not secret:
        return jsonify(ok=False, error="Scheduled agent discovery is not configured."), 503
    if not supplied.startswith("Bearer ") or not hmac.compare_digest(supplied[7:], secret):
        return jsonify(ok=False, error="Scheduled agent authorisation failed."), 401
    topic = ("Discover current open video and image generation models, public AI video demos, "
             "free or quota-limited AI creation sites, and GPU environments suitable for "
             "Wonder AI. Check model licences, real free quotas, hardware, API access, "
             "queue limits, duration limits and whether the service is actually callable. "
             "Prioritise video generation and practical engineering media.")
    try:
        oidc_token = request.headers.get("x-vercel-oidc-token")
        gateway_ready = bool(oidc_token or os.environ.get("VERCEL_OIDC_TOKEN") or
                             os.environ.get("AI_GATEWAY_API_KEY"))
        if ai is not None and gateway_ready:
            try:
                result = _run_sdk_agent(topic, "AI & Computing", oidc_token, "ba-gpu-orchestrator")
            except Exception:
                result = _run_free_research_agent(topic, "AI & Computing", "ba-gpu-orchestrator")
        else:
            result = _run_free_research_agent(topic, "AI & Computing", "ba-gpu-orchestrator")
        existing = _read_candidates()
        by_url = {str(row.get("url", "")).lower(): row for row in existing if row.get("url")}
        added = []
        for item in result.get("results", []):
            if not isinstance(item, dict):
                continue
            candidate = _normalise_candidate(
                item, topic, result.get("agent_name", "Free GPU Orchestrator"), "AI & Computing"
            )
            if not candidate or candidate["url"].lower() in by_url:
                continue
            by_url[candidate["url"].lower()] = candidate
            added.append(candidate)
        queue = list(by_url.values())[-500:]
        persistence = _write_candidates(queue) if added else {
            "ok": True, "persistent": bool(_github_conf()), "store": "No new candidates."
        }
        return jsonify(ok=True, agent=result.get("agent_name", "Free GPU Orchestrator"),
                       added=len(added), candidates=added[:30],
                       search_calls=result.get("search_calls", 0),
                       persistence=persistence,
                       note="Scheduled research completed. Candidates remain pending human review; nothing was published.")
    except Exception as exc:
        return jsonify(ok=False, error=str(exc)[:500]), 502


@bp.get("/api/admin/agent-control")
@auth.admin_required
def agent_control_status():
    try:
        candidates = _read_candidates()
        storage = "GitHub staging branch" if _github_conf() else "temporary backend cache"
        storage_error = ""
    except Exception as exc:
        candidates, storage, storage_error = [], "unavailable", str(exc)[:220]
    try:
        sdk_version = package_version("ai") + " beta" if ai is not None else None
    except PackageNotFoundError:
        sdk_version = "installed beta" if ai is not None else None
    return jsonify(
        ok=True,
        sdk_available=ai is not None,
        sdk_version=sdk_version,
        python_version=sys.version.split()[0],
        model=os.environ.get("WONDER_AGENT_MODEL", DEFAULT_MODEL),
        gateway_auth="Vercel OIDC" if request.headers.get("x-vercel-oidc-token") or os.environ.get("VERCEL_OIDC_TOKEN") else (
            "API key" if os.environ.get("AI_GATEWAY_API_KEY") else "not detected"
        ),
        github_staging=bool(_github_conf()),
        storage=storage,
        storage_error=storage_error,
        pending_count=sum(1 for row in candidates if row.get("status") == "pending_review"),
        candidates=candidates[-100:],
        free_model_note="The configured default model is listed at $0 token pricing; provider access and rate limits can change.",
        agents=[{k: a.get(k, "") for k in ("id", "name", "role", "mode")} for a in agent_engine.all_agents()],
    )


@bp.post("/api/admin/agent-control/run")
@auth.admin_required
@auth.rate("agent_control_run", 8, 3600)
def agent_control_run():
    data = request.get_json(silent=True) or {}
    topic = re.sub(r"\s+", " ", str(data.get("topic") or "")).strip()[:500]
    discipline = re.sub(r"\s+", " ", str(data.get("discipline") or "Engineering & STEM")).strip()[:100]
    agent_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(data.get("agent_id") or "ba-research-intelligence"))[:100]
    if len(topic) < 3:
        return jsonify(ok=False, error="Enter a research topic of at least three characters."), 400
    try:
        result = _run_sdk_agent(topic, discipline, request.headers.get("x-vercel-oidc-token"), agent_id)
        existing = _read_candidates()
        by_url = {str(row.get("url", "")).lower(): row for row in existing if row.get("url")}
        added = []
        for item in result["results"]:
            if not isinstance(item, dict):
                continue
            candidate = _normalise_candidate(item, topic, result.get("agent_name", "Research Intelligence"), discipline)
            if not candidate:
                continue
            prior = by_url.get(candidate["url"].lower())
            if prior:
                continue
            by_url[candidate["url"].lower()] = candidate
            added.append(candidate)
        queue = list(by_url.values())[-500:]
        persistence = _write_candidates(queue) if added else {
            "ok": True, "persistent": bool(_github_conf()),
            "store": "No new candidates were found."
        }
        return jsonify(
            ok=True, report=result["report"], model=result["model"],
            candidates=added, added=len(added), search_calls=result["search_calls"],
            source_errors=result["source_errors"], persistence=persistence,
            note="Candidates are staged for human review. Nothing has been published."
        )
    except Exception as exc:
        message = str(exc)
        if "401" in message or "403" in message or "429" in message:
            message = "The online AI model is unavailable or rate-limited. Check the Vercel AI Gateway free-model access and retry later."
        return jsonify(ok=False, error=message[:500]), 502


@bp.post("/api/admin/agent-control/approve")
@auth.admin_required
@auth.rate("agent_control_approve", 20, 3600)
def agent_control_approve():
    data = request.get_json(silent=True) or {}
    ids = data.get("ids") if isinstance(data, dict) else None
    if not isinstance(ids, list) or not ids or len(ids) > 50:
        return jsonify(ok=False, error="Select between 1 and 50 candidates to publish."), 400
    if not _github_conf():
        return jsonify(ok=False, error="GitHub publishing is not configured on the backend."), 503
    try:
        candidates = _read_candidates()
        selected = [row for row in candidates if row.get("id") in ids and row.get("status") == "pending_review"]
        if not selected:
            return jsonify(ok=False, error="No selected pending candidates were found."), 404
        current = store.load_data("learning_resources", [])
        if not isinstance(current, list):
            current = []
        seen = {str(row.get("url", "")).lower() for row in current if isinstance(row, dict)}
        added = []
        for candidate in selected:
            row = _publishable_row(candidate)
            if row["url"].lower() not in seen:
                current.append(row)
                seen.add(row["url"].lower())
                added.append(row)
        published = store.save_data("learning_resources", current)
        if not published.get("ok"):
            return jsonify(ok=False, error=published.get("reason", "GitHub did not confirm publication.")), 502
        selected_ids = {row["id"] for row in selected}
        for row in candidates:
            if row.get("id") in selected_ids:
                row["status"] = "published"
                row["published_at"] = _now()
        _write_candidates(candidates)
        return jsonify(
            ok=True, published=len(added), already_present=len(selected) - len(added),
            count=len(current), message="Approved resources were published to the shared learning_resources catalogue."
        )
    except Exception as exc:
        return jsonify(ok=False, error=str(exc)[:400]), 502


@bp.post("/api/admin/agent-control/reject")
@auth.admin_required
def agent_control_reject():
    data = request.get_json(silent=True) or {}
    ids = data.get("ids") if isinstance(data, dict) else None
    if not isinstance(ids, list) or not ids or len(ids) > 100:
        return jsonify(ok=False, error="Select candidates to reject."), 400
    try:
        candidates = _read_candidates()
        rejected = 0
        for row in candidates:
            if row.get("id") in ids and row.get("status") == "pending_review":
                row["status"] = "rejected"
                row["reviewed_at"] = _now()
                rejected += 1
        _write_candidates(candidates)
        return jsonify(ok=True, rejected=rejected)
    except Exception as exc:
        return jsonify(ok=False, error=str(exc)[:400]), 502
