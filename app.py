"""barAngel Wonder AI - backend (Flask).

Run locally:   python app.py            (reads .env from the repository root)
Production:    gunicorn app:app --workers 1 --threads 8 --timeout 180
(one worker on purpose: video jobs live in memory)
"""
import json
import os
import re
import io
import time
import hmac
import socket
import ipaddress
from urllib.parse import urlparse, urljoin, quote

import requests
from flask import Flask, request, jsonify, send_file, Response, stream_with_context
from werkzeug.exceptions import HTTPException
from werkzeug.utils import secure_filename

import store
store.load_env()

import apis      # noqa: E402
import auth      # noqa: E402
import chat      # noqa: E402
import image     # noqa: E402
import video     # noqa: E402
import search    # noqa: E402
import media as media_tools  # noqa: E402
import integrations  # noqa: E402
import barangel_core  # noqa: E402
import agent_engine  # noqa: E402
import llm_engine  # noqa: E402
import blood  # noqa: E402
import barangel_draft  # noqa: E402
import telegram_media  # noqa: E402
import wonder_agent  # noqa: E402

VERSION = "2.2.0"
DATA_NAMES = {"feed", "technology", "universe", "kingdom", "university", "images", "site", "barangel_projects", "barangel_knowledge", "visual_library", "media_models", "barangel_channels", "barangel_articles", "learning_resources", "barangel_project_courses"}

app = Flask(__name__)
app.register_blueprint(integrations.bp)
app.register_blueprint(telegram_media.bp)
app.config["MAX_CONTENT_LENGTH"] = 30 * 1024 * 1024

# Always allow the two official public frontends, even when a host-specific
# ALLOWED_ORIGINS value is supplied. No wildcard is added.
_CONFIGURED_ORIGINS = [o.strip() for o in os.environ.get(
    "ALLOWED_ORIGINS",
    "http://localhost:8000,http://127.0.0.1:8000,http://localhost:5500,http://127.0.0.1:5500"
).split(",") if o.strip()]
ORIGINS = sorted(set(_CONFIGURED_ORIGINS + [
    "https://wandabarangel-max.github.io",
    "https://barangel-wonder.vercel.app",
]))


@app.after_request
def cors(resp):
    origin = request.headers.get("Origin", "")
    if "*" in ORIGINS or origin in ORIGINS:
        resp.headers["Access-Control-Allow-Origin"] = origin or "*"
        resp.headers["Vary"] = "Origin"
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        resp.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        resp.headers["Access-Control-Max-Age"] = "86400"
    return resp


@app.errorhandler(Exception)
def on_error(e):
    if isinstance(e, HTTPException):
        return jsonify(ok=False, error=e.description), e.code
    app.logger.exception("Unhandled Wonder AI backend exception")
    return jsonify(ok=False, error="Wonder AI encountered an internal service error. Please retry; if it continues, check backend diagnostics in More -> Connect."), 500


def public_base():
    b = os.environ.get("PUBLIC_URL") or os.environ.get("RENDER_EXTERNAL_URL")
    if b:
        return b.rstrip("/")
    proto = request.headers.get("X-Forwarded-Proto", request.scheme)
    return f"{proto}://{request.host}"


def fail(msg, code=400):
    return jsonify(ok=False, error=msg), code


# ----------------------------------------------------------------- basics ----
@app.get("/")
def index():
    return jsonify(ok=True, name="barAngel Wonder AI backend", version=VERSION)


@app.get("/api/health")
def health():
    return jsonify(ok=True, version=VERSION, time=int(time.time()))


@app.post("/api/contact")
@auth.rate("public_contact", 5, 3600)
def public_contact():
    """Save a public message in the private Supabase inbox using an insert-only publishable key."""
    base = os.environ.get("SUPABASE_URL", "").rstrip("/")
    public_key = os.environ.get("SUPABASE_KEY") or os.environ.get("SUPABASE_PUBLISHABLE_KEY", "")
    if not (base and public_key):
        return fail("The secure Supabase inbox is not configured yet. Please use the WhatsApp or email contact links.", 503)
    d = request.get_json(silent=True) or {}
    name = str(d.get("name") or "").strip()[:100]
    email = str(d.get("email") or "").strip()[:254]
    message = str(d.get("message") or "").strip()[:5000]
    if not name or len(message) < 8:
        return fail("Please enter your name and a message of at least 8 characters.")
    if email and not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        return fail("Enter a valid email address or leave the email field blank.")
    payload = {"name": name, "email": email or None, "message": message, "status": "new"}
    try:
        response = requests.post(
            base + "/rest/v1/contact_messages",
            headers={"apikey": public_key, "Authorization": "Bearer " + public_key,
                     "Content-Type": "application/json", "Prefer": "return=minimal"},
            json=payload, timeout=20
        )
    except requests.RequestException:
        return fail("The secure message inbox could not be reached. Please use WhatsApp or email instead.", 502)
    if response.status_code not in (200, 201, 204):
        app.logger.warning("Supabase contact insert failed: HTTP %s", response.status_code)
        return fail("Your message could not be saved. Please use WhatsApp or email instead.", 502)
    return jsonify(ok=True, saved=True, message="Your message has been securely saved."), 201

@app.get("/api/status")
def status():
    out = {}
    for r in apis.registry():
        out.setdefault(r["type"], []).append({
            "id": r["id"], "name": r["name"], "model": r["model"], "enabled": r["enabled"],
            "ready": apis.ready(r), "capabilities": apis.capabilities(r), "note": r.get("note", ""), "max_duration": (r.get("extra") or {}).get("max_duration") or (8 if r.get("adapter") == "modelscope_video" else None)})
    return jsonify(ok=True, version=VERSION, providers=out, github=bool(store.gh_conf()),
                   youtube=bool(os.environ.get("YOUTUBE_KEY")), web_search=bool(os.environ.get("BRAVE_SEARCH_KEY")),
                   cloud_configured=store.cloud_configured(), admin=auth.configured())

@app.get("/api/diagnostics")
def diagnostics():
    """Read-only connection diagnostics. Never returns credentials or performs paid generations."""
    groups = {}
    for rec in apis.registry():
        kind = rec.get("type", "other")
        row = {
            "id": rec.get("id"),
            "name": rec.get("name"),
            "model": rec.get("model"),
            "enabled": bool(rec.get("enabled", True)),
            "configured": bool(apis.key_of(rec) or rec.get("keyless")),
            "ready": bool(apis.ready(rec)),
            "reason": apis.why_not(rec),
            "usage": apis.USAGE.get(rec.get("id"), {"ok": 0, "fail": 0})
        }
        groups.setdefault(kind, []).append(row)

    worker_url = (os.environ.get("WONDER_CLOUD_URL") or "").strip().rstrip("/")
    worker = {"configured": bool(worker_url), "reachable": False, "http_status": None,
              "llm": False, "storage": False, "metadata": False}
    kaggle_url = (os.environ.get("KAGGLE_WORKER_URL") or "").strip().rstrip("/")
    kaggle_token = os.environ.get("KAGGLE_WORKER_TOKEN", "").strip()
    kaggle_gpu = {"configured": bool(kaggle_url and kaggle_token), "reachable": False,
                  "gpu": None, "model": None, "queue_depth": None}
    if kaggle_url and kaggle_token:
        try:
            response = requests.get(kaggle_url + "/v1/health", timeout=6,
                                     headers={"Authorization": "Bearer " + kaggle_token,
                                              "Accept": "application/json"})
            if response.ok:
                payload = response.json()
                kaggle_gpu.update({"reachable": bool(payload.get("ok")),
                                   "gpu": payload.get("gpu"), "model": payload.get("model"),
                                   "queue_depth": payload.get("queue_depth")})
            else:
                kaggle_gpu["error"] = "Kaggle worker returned HTTP " + str(response.status_code)
        except requests.RequestException:
            kaggle_gpu["error"] = "Kaggle GPU worker could not be reached; check notebook and tunnel."
        except ValueError:
            kaggle_gpu["error"] = "Kaggle worker health endpoint did not return JSON."

    colab_url = (os.environ.get("COLAB_WORKER_URL") or "").strip().rstrip("/")
    colab_token = os.environ.get("COLAB_WORKER_TOKEN", "").strip()
    colab_gpu = {"configured": bool(colab_url and colab_token), "reachable": False,
                 "gpu": None, "model": None, "queue_depth": None}
    if colab_url and colab_token:
        try:
            response = requests.get(colab_url + "/v1/health", timeout=6,
                                     headers={"Authorization": "Bearer " + colab_token,
                                              "Accept": "application/json"})
            if response.ok:
                payload = response.json()
                colab_gpu.update({"reachable": bool(payload.get("ok")),
                                  "gpu": payload.get("gpu"), "model": payload.get("model"),
                                  "queue_depth": payload.get("queue_depth")})
            else:
                colab_gpu["error"] = "Colab worker returned HTTP " + str(response.status_code)
        except requests.RequestException:
            colab_gpu["error"] = "Colab GPU worker could not be reached; check notebook and tunnel."
        except ValueError:
            colab_gpu["error"] = "Colab worker health endpoint did not return JSON."
    if worker_url:
        try:
            response = requests.get(worker_url + "/health", timeout=5,
                                     headers={"Accept": "application/json"})
            worker["http_status"] = response.status_code
            if response.ok:
                payload = response.json()
                if not isinstance(payload, dict):
                    raise ValueError("Worker health response is not an object")
                worker.update({
                    "reachable": bool(payload.get("ok")),
                    "llm": bool(payload.get("llm")),
                    "storage": bool(payload.get("storage")),
                    "metadata": bool(payload.get("metadata")),
                    "storage_provider": payload.get("storage_provider")
                })
            else:
                worker["error"] = "Worker health endpoint returned HTTP " + str(response.status_code)
        except requests.RequestException:
            worker["error"] = "Worker health endpoint could not be reached"
        except ValueError:
            worker["error"] = "Worker health endpoint did not return JSON"

    configured_counts = {
        kind: sum(1 for item in rows if item["ready"])
        for kind, rows in groups.items()
    }
    return jsonify(
        ok=True,
        version=VERSION,
        checked_at=int(time.time()),
        policy="Read-only checks only. Provider readiness means credentials/configuration exist; it does not prove generation works.",
        providers=groups,
        ready_counts=configured_counts,
        cloud_worker=worker,
        kaggle_gpu_worker=kaggle_gpu,
        colab_gpu_worker=colab_gpu,
        storage={
            "supabase_configured": bool(os.environ.get("SUPABASE_URL") and
                (os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_KEY"))),
            "github_publishing_configured": bool(store.gh_conf())
        },
        integrations={
            "web_search": bool(os.environ.get("BRAVE_SEARCH_KEY") or os.environ.get("TAVILY_API_KEY")),
            "youtube": bool(os.environ.get("YOUTUBE_KEY")),
            "admin": auth.configured()
        }
    )


# ------------------------------------------------ Shared Intelligence Core ----
def _barangel_memory_context(owner):
    """Build a small retrieval context for ordinary Wonder AI chat."""
    owner = learning_memory.valid_owner(owner)
    if not owner:
        return ""
    try:
        notes = learning_memory.recall(owner, limit=10)
        resources = learning_memory.list_resources(owner, limit=8)
        parts = []
        if notes:
            parts.append("SAVED LEARNING NOTES:\n" + "\n".join(
                f"- [{n['bot']}] {n['topic']}: {n['note'][:700]}" for n in notes))
        if resources:
            parts.append("SAVED STUDY RESOURCES (links only; inspect source before relying on it):\n" + "\n".join(
                f"- {x.get('title','Resource')} | {x.get('source','web')} | {x.get('url','')}" for x in resources[:8]))
        return "\n\n".join(parts)[:6000]
    except Exception:
        app.logger.exception("Could not retrieve barAngel learning context")
        return ""


def _barangel_remember_if_requested(owner, messages, reply):
    """Only persist ordinary chat when the user explicitly asks Wonder AI to remember it."""
    owner = learning_memory.valid_owner(owner)
    if not owner or not messages or not reply:
        return False
    last = messages[-1] if isinstance(messages[-1], dict) else {}
    prompt = str(last.get("content") or "")
    trigger = re.search(r"\b(remember this|remember that|save this to (my )?(barangel )?memory|remember for later|keep this in memory)\b", prompt, re.I)
    if not trigger:
        return False
    topic = re.sub(r"\s+", " ", prompt).strip()[:150] or "Saved conversation"
    note = ("User asked to remember this conversation. User message: " + prompt[:1200]
            + "\nWonder AI response: " + str(reply)[:2200])
    try:
        learning_memory.remember(owner, "wonder-ai", topic, note, confidence=0.75)
        return True
    except Exception:
        # Memory is optional: a storage failure must never turn a successful AI
        # response into a failed chat request, especially on ephemeral hosts.
        app.logger.exception("Could not save requested Wonder AI memory")
        return False


# ------------------------------------------------------------------- AI ----
@app.post("/api/chat")
@auth.rate("chat", 40, 60)
def api_chat():
    d = request.get_json(silent=True) or {}
    imgs = [i for i in (d.get("images") or [])[:3] if isinstance(i, str) and i.startswith("data:image/")]
    try:
        messages = d.get("messages") or []
        memory_context = _barangel_memory_context(d.get("owner"))
        res = chat.route_chat(
            messages=messages, mode=str(d.get("mode") or "general"),
            agent=d.get("agent"), images=imgs, web=bool(d.get("web")),
            max_tokens=min(int(d.get("max_tokens") or 1500), 2500),
            memory_context=memory_context)
        res["memory_saved"] = _barangel_remember_if_requested(d.get("owner"), messages, res.get("reply", ""))
        return jsonify(ok=True, **res)
    except apis.AllFailed as e:
        app.logger.warning("Chat provider chain exhausted: %s", str(e)[:1200])
        return fail("Wonder AI could not reach an available chat model. Check the enabled Chat providers in Admin -> API Manager, then retry.", 502)
    except apis.ProviderError as e:
        return fail(str(e))


@app.post("/api/chat/stream")
@auth.rate("chat", 40, 60)
def api_chat_stream():
    """Server-sent events for real token-by-token chat responses."""
    import json

    d = request.get_json(silent=True) or {}
    imgs = [i for i in (d.get("images") or [])[:3]
            if isinstance(i, str) and i.startswith("data:image/")]
    messages = d.get("messages") or []
    memory_context = _barangel_memory_context(d.get("owner"))

    @stream_with_context
    def events():
        streamed_reply = []
        try:
            for event in chat.route_chat_stream(
                messages=messages, mode=str(d.get("mode") or "general"),
                agent=d.get("agent"), images=imgs, web=bool(d.get("web")),
                max_tokens=min(int(d.get("max_tokens") or 1500), 2500),
                memory_context=memory_context
            ):
                if event.get("type") == "delta":
                    streamed_reply.append(event.get("text", ""))
                if event.get("type") == "done":
                    event["memory_saved"] = _barangel_remember_if_requested(
                        d.get("owner"), messages, "".join(streamed_reply))
                yield "data: " + json.dumps(event, ensure_ascii=False) + "\n\n"
        except apis.AllFailed as e:
            yield "data: " + json.dumps({"type": "error",
                "error": "No AI provider answered. " + str(e)[:500]}, ensure_ascii=False) + "\n\n"
        except apis.ProviderError as e:
            yield "data: " + json.dumps({"type": "error", "error": str(e)},
                                         ensure_ascii=False) + "\n\n"
        except Exception:
            app.logger.exception("Chat stream failed")
            yield "data: " + json.dumps({"type": "error",
                "error": "The response stream failed unexpectedly."}) + "\n\n"

    return Response(events(), mimetype="text/event-stream",
                    headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


@app.post("/api/image")
@auth.rate("image", 15, 600)
def api_image():
    d = request.get_json(silent=True) or {}
    prompt = str(d.get("prompt") or "").strip()[:1500]
    img = d.get("image")
    if not prompt:
        return fail("Describe the image you want.")
    if img and (not str(img).startswith("data:image/") or len(img) > 11_000_000):
        return fail("Reference image must be an image under 8 MB.")
    try:
        return jsonify(ok=True, **image.route_image(prompt, d.get("aspect") or "1:1", img, public_base()))
    except apis.AllFailed as e:
        app.logger.warning("Image provider chain exhausted: %s", str(e)[:1200])
        return fail("Image generation is temporarily unavailable. Check the enabled Image providers in Admin -> API Manager, then retry.", 502)



@app.post("/api/forge/blood/run")
@auth.rate("blood", 30, 60)
def api_forge_blood_run():
    """Run isolated Blood source; no Python, shell, filesystem or network access."""
    d = request.get_json(silent=True) or {}
    source = d.get("code")
    try:
        return jsonify(blood.run(source))
    except blood.BloodError as e:
        return fail(str(e), 400)


@app.post("/api/forge/draft/run")
@auth.rate("barangel_draft", 30, 60)
def api_forge_draft_run():
    """Render safe declarative barAngel Draft geometry to SVG."""
    data = request.get_json(silent=True) or {}
    source = data.get("code")
    try:
        return jsonify(barangel_draft.run(source))
    except barangel_draft.DraftError as error:
        return fail(str(error), 400)


@app.post("/api/video")
@auth.rate("video", 12, 3600)
def api_video():
    d = request.get_json(silent=True) or {}
    prompt = str(d.get("prompt") or "").strip()[:1500]
    img = d.get("image")
    try:
        duration = max(3, min(int(d.get("duration") or 5), 45))
    except (TypeError, ValueError):
        return fail("Video duration must be between 3 and 45 seconds.")
    if img and (not str(img).startswith("data:image/") or len(img) > 11_000_000):
        return fail("Reference image must be an image under 8 MB.")
    if not prompt and not img:
        return fail("Describe the video or attach an image.")
    prompt = prompt or "Animate this image with natural, cinematic motion"
    try:
        skip = d.get("exclude") if isinstance(d.get("exclude"), list) else []
        allow_paid = bool(d.get("allow_paid"))
        quality = str(d.get("quality") or "standard").lower()
        if quality not in ("draft", "standard", "high"):
            quality = "standard"
        return jsonify(ok=True, job=video.start(prompt, img, public_base(), duration,
                                                tuple(str(x)[:60] for x in skip[:8]),
                                                allow_paid=allow_paid, quality=quality),
                       paid_providers_allowed=allow_paid or os.environ.get("ALLOW_PAID_VIDEO", "").strip().lower() in ("1", "true", "yes"),
                       quality=quality)
    except apis.AllFailed as e:
        app.logger.warning("Video provider chain exhausted: %s", str(e)[:1200])
        return fail("No video provider accepted the job. Check Admin -> API Manager.", 502)


@app.get("/api/job/<jid>")
def api_job(jid):
    s = video.status(jid)
    if not s:
        return fail("Unknown or expired job (the server may have restarted).", 404)
    return jsonify(ok=True, **s)


@app.post("/api/stt")
@auth.rate("stt", 30, 600)
def api_stt():
    f = request.files.get("audio")
    if not f:
        return fail("No audio uploaded.")
    data = f.read()
    if not data or len(data) > 20 * 1024 * 1024:
        return fail("Audio is empty or too large.")
    try:
        return jsonify(ok=True, **chat.transcribe(data, secure_filename(f.filename or "voice.webm"),
                                                  f.mimetype or "audio/webm"))
    except apis.AllFailed as e:
        app.logger.warning("Speech provider chain exhausted: %s", str(e)[:1200])
        return fail("Voice transcription is temporarily unavailable. Check the enabled Speech providers in Admin -> API Manager, then retry.", 502)


# ------------------------------------------------------ Studio movie export ----
def _generated_video_source_allowed(url):
    if not _safe_url(url):
        return False
    host = (urlparse(url).hostname or "").lower().rstrip(".")
    allowed = (
        "fal.media", "replicate.delivery", "replicate.com",
        "storage.googleapis.com", "modelscope.cn", "modelscope.com",
        "pollinations.ai", "agnes-ai.com", "bigmodel.cn", "z.ai", "hf.space",
    )
    if any(host == domain or host.endswith("." + domain) for domain in allowed):
        return True
    # Permit only the currently configured Kaggle worker host and its signed MP4 route.
    worker_host = urlparse(os.environ.get("KAGGLE_WORKER_URL", "")).hostname
    parsed = urlparse(url)
    return bool(worker_host and host == worker_host and parsed.path.startswith("/v1/media/"))


def _download_generated_clip(url, index, remaining):
    current = url
    for _ in range(4):
        if not _generated_video_source_allowed(current):
            raise ValueError("A movie clip URL is not from an approved public video provider.")
        response = requests.get(current, stream=True, timeout=(10, 60),
                                allow_redirects=False, headers={"User-Agent": apis.UA})
        if response.status_code in (301, 302, 303, 307, 308) and response.headers.get("Location"):
            current = urljoin(current, response.headers["Location"])
            response.close()
            continue
        if response.status_code >= 400:
            response.close()
            raise ValueError("A hosted scene clip could not be retrieved (HTTP " + str(response.status_code) + ").")
        mime = (response.headers.get("Content-Type") or "").split(";")[0].lower()
        if not (mime.startswith("video/") or mime == "application/octet-stream"):
            response.close()
            raise ValueError("A hosted scene URL did not return a video file.")
        declared = response.headers.get("Content-Length")
        if declared and declared.isdigit() and int(declared) > remaining:
            response.close()
            raise ValueError("The combined movie clips exceed the 26 MB export limit.")
        chunks, size = [], 0
        try:
            for chunk in response.iter_content(256 * 1024):
                if not chunk:
                    continue
                size += len(chunk)
                if size > remaining:
                    raise ValueError("The combined movie clips exceed the 26 MB export limit.")
                chunks.append(chunk)
        finally:
            response.close()
        data = b"".join(chunks)
        if not data:
            raise ValueError("A hosted scene clip was empty.")
        ext = ".webm" if "webm" in mime else (".mov" if "quicktime" in mime else ".mp4")
        return ("scene-" + str(index + 1) + ext, data)
    raise ValueError("A hosted scene clip redirected too many times.")


@app.post("/api/media/compose")
@auth.rate("media-compose", 2, 3600)
def api_media_compose():
    try:
        payload = request.get_json(silent=True) if request.is_json else None
        if isinstance(payload, dict) and isinstance(payload.get("clip_urls"), list):
            urls = payload["clip_urls"]
            if not 2 <= len(urls) <= 6:
                return fail("Choose between 2 and 6 hosted scene clips.", 400)
            files, total = [], 0
            for index, url in enumerate(urls):
                name, data = _download_generated_clip(str(url), index, media_tools.MAX_TOTAL_BYTES - total)
                total += len(data)
                files.append((name, data))
        else:
            clips = request.files.getlist("clips")
            files = [(secure_filename(f.filename or "clip.mp4"), f.read()) for f in clips]
        result = media_tools.compose_mp4(files)
        # Stream the finished MP4 in chunks. Vercel applies a 4.5 MB
        # buffered-response limit; streaming avoids buffering the whole movie
        # into a serverless response payload.
        def movie_chunks():
            for offset in range(0, len(result), 256 * 1024):
                yield result[offset:offset + 256 * 1024]
        return Response(stream_with_context(movie_chunks()), mimetype="video/mp4",
                        headers={"Content-Disposition": 'attachment; filename="barangel-wonder-movie.mp4"',
                                 "Content-Length": str(len(result)), "Cache-Control": "no-store"})
    except ValueError as e:
        return fail(str(e), 400)
    except Exception:
        app.logger.exception("Wonder Studio movie export failed")
        return fail("Movie export could not complete on this backend. Try fewer or shorter clips, or export locally.", 502)


# ----------------------------------------------------- public GitHub discovery ----
_GITHUB_REPO_CACHE = {}

@app.get("/api/github/repos")
@auth.rate("github-repos", 8, 60)
def api_github_repos():
    """Search public GitHub repositories; no GitHub token or paid service is required."""
    query = re.sub(r"\s+", " ", (request.args.get("q") or "").strip())[:120]
    if len(query) < 2:
        return fail("Enter at least two characters to search public GitHub repositories.")
    cache_key = query.casefold()
    cached = _GITHUB_REPO_CACHE.get(cache_key)
    now = time.time()
    if cached and now - cached["time"] < 600:
        return jsonify(ok=True, source="GitHub public REST API", cached=True,
                       query=query, results=cached["results"])
    try:
        response = requests.get(
            "https://api.github.com/search/repositories",
            params={"q": query, "sort": "stars", "order": "desc", "per_page": 12},
            headers={"Accept": "application/vnd.github+json",
                     "X-GitHub-Api-Version": "2022-11-28",
                     "User-Agent": "barAngel-Wonder-AI"},
            timeout=12,
        )
        if response.status_code == 403:
            return fail("GitHub's public search limit has been reached temporarily. Try again later or use the curated repository list below.", 429)
        response.raise_for_status()
        payload = response.json()
        results = []
        for item in (payload.get("items") or [])[:12]:
            license_info = item.get("license") or {}
            results.append({
                "name": str(item.get("full_name") or "")[:180],
                "description": str(item.get("description") or "")[:600],
                "url": str(item.get("html_url") or ""),
                "stars": int(item.get("stargazers_count") or 0),
                "forks": int(item.get("forks_count") or 0),
                "language": str(item.get("language") or "")[:80],
                "license": str(license_info.get("spdx_id") or license_info.get("name") or "Not specified")[:100],
                "updated_at": item.get("pushed_at"),
                "topics": [str(x)[:60] for x in (item.get("topics") or [])[:8]],
                "archived": bool(item.get("archived")),
            })
        _GITHUB_REPO_CACHE[cache_key] = {"time": now, "results": results}
        return jsonify(ok=True, source="GitHub public REST API", cached=False,
                       query=query, results=results)
    except requests.RequestException:
        app.logger.exception("Public GitHub repository search failed")
        return fail("GitHub repository search is temporarily unavailable. The curated links remain available.", 502)
    except (TypeError, ValueError):
        return fail("GitHub returned an unexpected repository-search response.", 502)


# ----------------------------------------------------------------- search ----
@app.get("/api/search")
@auth.rate("search", 60, 60)
def api_search():
    q = (request.args.get("q") or "").strip()[:200]
    if not q:
        return fail("Type something to search.")
    return jsonify(ok=True, **search.run(q, request.args.get("src", "all")))




# ------------------------------------------------ approved content search ----
def _approved_content_catalog():
    """Return only owner-approved channels; this list controls curated discovery."""
    rows = store.load_data("barangel_channels", [])
    return [x for x in rows if isinstance(x, dict) and x.get("approved") is True and x.get("url")]


@app.get("/api/content/search")
@auth.rate("content_search", 60, 60)
def api_content_search():
    """Search only sources and video channels approved in the barAngel content catalogue."""
    q = (request.args.get("q") or "").strip()[:200]
    if len(q) < 2:
        return fail("Enter at least two characters to search approved learning sources.")
    src = request.args.get("src", "all")
    if src not in ("all", "wiki", "papers", "archive", "archive_video", "peertube", "ddg", "web", "video", "videos", "images", "instagram", "tiktok", "telegram", "social"):
        src = "all"
    found = search.run(q, src)
    results = found.get("results") or {}
    return jsonify(ok=True, results=results, approved_only=bool(found.get("approved_only", False)),
                   source_policy="Federated public educational discovery. Each record identifies whether it is owner-approved; verify independent publishers and item rights.",
                   result_count=sum(len(v) for v in results.values()),
                   errors=found.get("errors") or {})

# ---------------------------------------------------------- AI research ----
@app.post("/api/research")
@auth.rate("research", 12, 60)
def api_research():
    """Search public sources, then use the configured AI router to synthesize a cited brief."""
    d = request.get_json(silent=True) or {}
    q = str(d.get("query") or "").strip()[:240]
    src = str(d.get("source") or "all")[:20]
    if len(q) < 3:
        return fail("Enter a research question of at least 3 characters.")
    if src not in ("all", "wiki", "papers", "archive", "ddg", "web", "video", "videos"):
        src = "all"
    found = search.run(q, src)
    rows = []
    for group in (found.get("results") or {}).values():
        rows.extend(group or [])
    rows = rows[:24]
    if not rows:
        return fail("No source results were found. Try another search or source.", 404)
    refs, context = [], []
    for i, item in enumerate(rows, 1):
        ref = {"id": i, "title": str(item.get("title") or "Untitled")[:240],
               "source": str(item.get("source") or "web")[:40],
               "url": str(item.get("url") or "")[:1200],
               "snippet": str(item.get("snippet") or "")[:900]}
        refs.append(ref)
        context.append(f"[{i}] {ref['title']} | {ref['source']} | {ref['url']}\n{ref['snippet']}")
    prompt = (
        "Prepare a rigorous barAngel Intelligence research brief for this question: " + q +
        "\n\nUse only the supplied search evidence for factual claims. Do not invent facts, "
        "paper contents, dates, authors or conclusions. Distinguish source-supported findings "
        "from engineering interpretation and open questions. Cite factual statements using "
        "the exact reference numbers [1], [2], etc. If evidence is thin or conflicting, say so. "
        "Organise the report with: Executive insight; What the sources show; Technical explanation; "
        "Practical implications for learning, engineering or invention; Limitations and unknowns; "
        "Next research steps. Keep the response useful and technically clear.\n\n"
        "SEARCH EVIDENCE (snippets and metadata, not full papers):\n" + "\n\n".join(context)
    )
    try:
        result = chat.route_chat(
            messages=[{"role": "user", "content": prompt}],
            mode="research",
            agent={"id": "barangel-research-orchestrator",
                   "name": "barAngel AI Research Orchestrator",
                   "instructions": "You are an evidence-led research synthesis agent. Preserve uncertainty and cite supplied references."},
            web=False, max_tokens=2200, temperature=0.25)
    except apis.AllFailed as e:
        app.logger.warning("Research synthesis provider chain exhausted: %s", str(e)[:1200])
        return fail("Research sources were found, but the AI synthesis service is temporarily unavailable. Check Chat providers in Admin -> API Manager.", 502)
    except apis.ProviderError as e:
        return fail(str(e))
    return jsonify(ok=True, query=q, report=result.get("reply", ""), provider=result.get("provider"),
                   model=result.get("model"), references=refs, source_errors=found.get("errors") or {},
                   evidence_count=len(refs), generated_at=int(time.time()))


@app.post("/api/agent/live")
@auth.rate("agent_live", 4, 60)
def api_agent_live():
    """Server-sent events: the lead agent searches and hands tasks to specialists."""
    task = str((request.get_json(silent=True) or {}).get("task") or "").strip()[:800]
    if len(task) < 5:
        return fail("Describe the task in at least 5 characters.")

    @stream_with_context
    def events():
        try:
            for event in wonder_agent.run(task):
                yield "data: " + json.dumps(event, ensure_ascii=False) + "\n\n"
        except Exception:
            app.logger.exception("Live agent failed")
            yield "data: " + json.dumps({"type": "fail", "error": "The live agent stopped unexpectedly."}) + "\n\n"

    return Response(events(), mimetype="text/event-stream",
                    headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


# ------------------------------------------------------------------ media ----

def _approved_content_url(target):
    """Require exact approved social/video profile paths or an approved source domain."""
    parsed = urlparse(str(target or ""))
    host = (parsed.hostname or "").lower().removeprefix("www.")
    path = ((parsed.path or "/").rstrip("/") or "/").lower()
    for row in _approved_content_catalog():
        approved = urlparse(str(row.get("url") or ""))
        approved_host = (approved.hostname or "").lower().removeprefix("www.")
        approved_path = ((approved.path or "/").rstrip("/") or "/").lower()
        platform = str(row.get("platform") or "").lower()
        if not approved_host:
            continue
        if platform in ("youtube", "instagram", "tiktok"):
            if host == approved_host and (path == approved_path or path.startswith(approved_path + "/")):
                return True
        elif host == approved_host or host.endswith("." + approved_host):
            return True
    return False


def _safe_url(u):
    p = urlparse(u)
    if p.scheme != "https" or not p.hostname:
        return False
    try:
        for info in socket.getaddrinfo(p.hostname, 443):
            ip = ipaddress.ip_address(info[4][0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
                return False
    except Exception:
        return False
    return True


@app.post("/api/browse")
@auth.rate("browse", 24, 60)
def api_browse():
    """Read a public HTTPS page for the Wonder AI browser/research assistant."""
    d = request.get_json(silent=True) or {}
    target = str(d.get("url") or "").strip()[:2048]
    if not _safe_url(target):
        return fail("Only public HTTPS pages can be read.", 400)
    if not _approved_content_url(target):
        return fail("This page is outside the owner-approved barAngel content catalogue. The owner must approve its source before Wonder can read or index it.", 403)
    response = None
    for _ in range(4):
        if not _safe_url(target):
            return fail("The page redirected to an unsafe address.", 400)
        if not _approved_content_url(target):
            return fail("The page redirected outside the owner-approved content catalogue.", 403)
        try:
            response = requests.get(target, stream=True, timeout=(5, 12), allow_redirects=False,
                                    headers={"User-Agent": apis.UA, "Accept": "text/html,text/plain"})
        except requests.RequestException:
            return fail("Could not reach that page.", 502)
        if response.status_code in (301, 302, 303, 307, 308) and response.headers.get("Location"):
            target = urljoin(target, response.headers["Location"])
            response.close()
            continue
        break
    else:
        return fail("Too many page redirects.", 502)
    if response.status_code >= 400:
        response.close()
        return fail("The page returned HTTP " + str(response.status_code), 502)
    content_type = (response.headers.get("Content-Type") or "").split(";")[0].lower()
    if content_type not in ("text/html", "text/plain", "application/xhtml+xml"):
        response.close()
        return fail("The browser reader supports HTML and plain-text pages only.", 415)
    chunks, size = [], 0
    try:
        for chunk in response.iter_content(65536):
            size += len(chunk)
            if size > 1_500_000:
                break
            chunks.append(chunk)
    finally:
        response.close()
    page = search.extract_page(b"".join(chunks), content_type)
    if not page["text"]:
        return fail("No readable page text was found.", 422)
    return jsonify(ok=True, url=target, title=page["title"], description=page["description"],
                   text=page["text"], truncated=size > 1_500_000)


@app.get("/api/media")
@auth.rate("media", 80, 600)
def media_proxy():
    """Fetch a generated image/video so the browser can save it (CORS + expiring links)."""
    u = request.args.get("url", "")
    for _ in range(4):
        if not _safe_url(u):
            return fail("URL not allowed.")
        r = requests.get(u, stream=True, timeout=30, allow_redirects=False, headers={"User-Agent": apis.UA})
        if r.status_code in (301, 302, 303, 307, 308) and r.headers.get("Location"):
            u = requests.compat.urljoin(u, r.headers["Location"])
            continue
        break
    else:
        return fail("Too many redirects.")
    if r.status_code >= 400:
        return fail(f"Source answered {r.status_code}.", 502)
    ctype = (r.headers.get("Content-Type") or "").split(";")[0]
    if not ctype.startswith(("image/", "video/", "audio/")):
        r.close()
        return fail("Only image, video and audio files can be fetched.")
    limit = 80 * 1024 * 1024
    declared = r.headers.get("Content-Length")
    if declared and declared.isdigit() and int(declared) > limit:
        r.close()
        return fail("File too large.")

    # Stream instead of buffering: Vercel rejects buffered responses over 4.5 MB.
    def chunks():
        size = 0
        try:
            for chunk in r.iter_content(1024 * 256):
                size += len(chunk)
                if size > limit:
                    raise RuntimeError("File too large.")
                yield chunk
        finally:
            r.close()

    return Response(chunks(), mimetype=ctype, headers={"Cache-Control": "private, max-age=3600"})


@app.get("/media/tmp/<tid>")
def media_tmp(tid):
    v = apis.tmp_get(tid)
    if not v:
        return fail("Expired.", 404)
    return Response(v[0], mimetype=v[1])


@app.get("/media/<name>")
def media_upload(name):
    p = store.UPLOADS / secure_filename(name)
    if not p.exists():
        return fail("Not found.", 404)
    return send_file(p)


@app.get("/api/barangel/visuals")
@auth.rate("visuals", 30, 60)
def api_barangel_visuals():
    """Pull licensed reference-image candidates from Wikimedia Commons on demand."""
    import json
    from pathlib import Path

    path = Path(__file__).resolve().parent / "data" / "visual_library.json"
    try:
        catalog = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return fail("The barAngel visual library is temporarily unavailable.", 503)
    categories = catalog.get("categories") or []
    category_id = (request.args.get("category") or "").strip()[:80]
    query = (request.args.get("q") or "").strip()[:200]
    selected = next((item for item in categories if item.get("id") == category_id), None)
    if category_id == "founder":
        return jsonify(ok=True, category=category_id, results=[],
                        message="Founder identity visuals must come from user-approved reference images.")
    if not query and selected:
        query = selected.get("commons_query") or selected.get("title") or ""
    if not query:
        return jsonify(ok=True, catalog=catalog, results=[], message="Choose a category or provide a search query.")
    try:
        limit = max(1, min(int(request.args.get("limit") or 8), 12))
        results = search.commons_images(query, limit)
        return jsonify(ok=True, category=category_id or None, query=query, results=results,
                        source="Wikimedia Commons",
                        note="Review each item's license and attribution before reuse.")
    except Exception:
        app.logger.exception("barAngel visual reference search failed")
        return fail("Reference-image search is temporarily unavailable. Try again shortly.", 502)


@app.get("/api/data/<name>")
def api_data(name):
    """Fresh owner edits (used until GitHub Pages rebuilds)."""
    if name not in DATA_NAMES:
        return fail("Unknown dataset.", 404)
    v = store.read_json(f"data-{name}.json", None)
    if v is None:
        return fail("No override.", 404)
    return jsonify(v)


# ------------------------------------------------------------------ admin ----
@app.post("/api/admin/login")
def admin_login():
    if not auth.allow("login", 8, 600):
        return fail("Too many attempts. Wait 10 minutes.", 429)
    if not auth.configured():
        return fail("Admin is not set up: put ADMIN_PASSWORD_HASH in the server environment.", 503)
    d = request.get_json(silent=True) or {}
    u_ok = hmac.compare_digest(str(d.get("username", "")).strip().lower(), auth.username().lower())
    p_ok = auth.verify_password(str(d.get("password", "")), auth.current_hash())
    if u_ok and p_ok:
        return jsonify(ok=True, token=auth.make_token(auth.username()), user=auth.username())
    time.sleep(1)
    return fail("Wrong username or password.", 401)


@app.get("/api/admin/me")
@auth.admin_required
def admin_me():
    return jsonify(ok=True, user=auth.username())


@app.post("/api/admin/password")
@auth.admin_required
def admin_password():
    d = request.get_json(silent=True) or {}
    if not auth.verify_password(str(d.get("old", "")), auth.current_hash()):
        return fail("Current password is wrong.", 403)
    new = str(d.get("new", ""))
    if len(new) < 8:
        return fail("New password must be at least 8 characters.")
    h = auth.set_password(new)
    return jsonify(ok=True, hash=h, note="The old password stopped working. To keep this after a server "
                   "restart, also set ADMIN_PASSWORD_HASH to this hash in your host's environment settings.")


@app.get("/api/admin/status")
@auth.admin_required
def admin_status():
    return jsonify(ok=True, github=store.gh_check(), youtube=bool(os.environ.get("YOUTUBE_KEY")),
                   apis=[apis.public_view(r) for r in apis.registry()])



@app.get("/api/admin/huggingface/models")
@auth.admin_required
def admin_huggingface_models():
    """Return the live Hugging Face chat-model catalogue without exposing the token."""
    try:
        models = apis.huggingface_models(request.args.get("limit", 100))
        return jsonify(ok=True, provider="Hugging Face Inference Providers",
                       count=len(models), models=models)
    except Exception as exc:
        message = str(exc)
        status = 401 if "401" in message or "403" in message else 502
        return fail("Hugging Face model discovery failed: " + message[:240], status)


@app.post("/api/admin/huggingface/test")
@auth.admin_required
def admin_huggingface_test():
    """Test a selected Hugging Face chat model using the server-side secret."""
    data = request.get_json(silent=True) or {}
    model = str(data.get("model") or "deepseek-ai/DeepSeek-V4.1-Flash")[:180]
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+(?::[A-Za-z0-9_.-]+)?", model):
        return fail("Invalid Hugging Face model identifier.")
    try:
        rec = {"id": "huggingface-live-test", "name": "Hugging Face live test",
               "type": "chat", "adapter": "openai_chat",
               "base_url": "https://router.huggingface.co/v1", "model": model,
               "key_env": "HF_TOKEN", "enabled": True, "extra": {}}
        from chat import openai_chat
        answer, used_model = openai_chat(rec, [{"role": "user", "content": "Reply with exactly: Wonder AI Hugging Face connection is working."}], None, 80, 0.1)
        return jsonify(ok=True, model=used_model, reply=answer)
    except Exception as exc:
        return fail("Hugging Face inference test failed: " + str(exc)[:260], 502)


@app.get("/api/admin/apis")
@auth.admin_required
def admin_apis():
    return jsonify(ok=True, apis=[apis.public_view(r) for r in apis.registry()],
                   adapters=apis.ADAPTER_NAMES)


@app.post("/api/admin/apis")
@auth.admin_required
def admin_apis_save():
    d = request.get_json(silent=True) or {}
    name = str(d.get("name", "")).strip()[:60]
    rtype = d.get("type")
    if not name or rtype not in apis.ADAPTER_NAMES:
        return fail("Name and a valid type (chat / image / video / stt) are required.")
    rid = re.sub(r"[^a-z0-9-]", "-", str(d.get("id") or name).lower()).strip("-")[:40] or "api"
    adapter = d.get("adapter") or apis.ADAPTER_NAMES[rtype][0]
    if adapter not in apis.ADAPTER_NAMES[rtype]:
        return fail(f"Adapter {adapter} does not fit type {rtype}.")
    base = str(d.get("base_url", "")).strip()
    if not base.startswith(("https://", "http://")):
        return fail("Base URL must start with https://")
    extra = d.get("extra") if isinstance(d.get("extra"), dict) else {}
    rec = {"id": rid, "name": name, "type": rtype, "adapter": adapter, "base_url": base,
           "model": str(d.get("model", "")).strip(), "vision_model": str(d.get("vision_model", "")).strip(),
           "key_env": re.sub(r"[^A-Z0-9_]", "", str(d.get("key_env", "")).upper()),
           "enabled": bool(d.get("enabled", True)), "note": str(d.get("note", ""))[:160],
           "keyless": bool(d.get("keyless", False)), "extra": extra}
    reg = apis.registry()
    for i, r in enumerate(reg):
        if r["id"] == rid:
            reg[i] = rec
            break
    else:
        reg.append(rec)
    apis.save_registry(reg)
    key = str(d.get("api_key", "")).strip()
    if key and not key.startswith("•"):
        apis.set_key(rid, key)
    return jsonify(ok=True, api=apis.public_view(rec))


@app.post("/api/admin/apis/bulk")
@auth.admin_required
def admin_apis_bulk():
    """Import up to 30 provider records and keys through the authenticated owner console."""
    d = request.get_json(silent=True) or {}
    items = d.get("providers") if isinstance(d, dict) else None
    if not isinstance(items, list) or not items or len(items) > 30:
        return fail("Send a providers array containing 1 to 30 provider records.")
    reg = apis.registry()
    saved, errors = [], []
    for idx, item in enumerate(items):
        if not isinstance(item, dict):
            errors.append(f"Item {idx + 1}: expected an object.")
            continue
        name = str(item.get("name") or "").strip()[:60]
        rtype = str(item.get("type") or "chat")
        if not name or rtype not in apis.ADAPTER_NAMES:
            errors.append(f"Item {idx + 1}: name and valid type are required.")
            continue
        rid = re.sub(r"[^a-z0-9-]", "-", str(item.get("id") or name).lower()).strip("-")[:40] or f"provider-{idx+1}"
        adapter = str(item.get("adapter") or apis.ADAPTER_NAMES[rtype][0])
        base = str(item.get("base_url") or "").strip().rstrip("/")
        if adapter not in apis.ADAPTER_NAMES[rtype] or not base.startswith("https://"):
            errors.append(f"{name}: unsupported adapter or base URL (HTTPS required).")
            continue
        rec = {
            "id": rid, "name": name, "type": rtype, "adapter": adapter,
            "base_url": base, "model": str(item.get("model") or "").strip()[:180],
            "vision_model": str(item.get("vision_model") or "").strip()[:180],
            "key_env": re.sub(r"[^A-Z0-9_]", "", str(item.get("key_env") or "").upper()),
            "enabled": bool(item.get("enabled", True)), "note": str(item.get("note") or "")[:160],
            "keyless": bool(item.get("keyless", False)),
            "extra": item.get("extra") if isinstance(item.get("extra"), dict) else {}
        }
        existing = next((i for i, old in enumerate(reg) if old.get("id") == rid), None)
        if existing is None:
            reg.append(rec)
        else:
            reg[existing] = rec
        key = str(item.get("api_key") or "").strip()
        if key and not key.startswith("•"):
            apis.set_key(rid, key)
        saved.append(rid)
    apis.save_registry(reg)
    return jsonify(ok=True, saved=saved, errors=errors,
                   warning="Keys entered here are stored in the backend runtime. On hosts with ephemeral storage they can be lost after restart; use host Environment/Secrets for durable keys.")


@app.delete("/api/admin/apis/<rid>")
@auth.admin_required
def admin_apis_delete(rid):
    apis.save_registry([r for r in apis.registry() if r["id"] != rid])
    apis.set_key(rid, "")
    return jsonify(ok=True)


@app.post("/api/admin/apis/<rid>/toggle")
@auth.admin_required
def admin_apis_toggle(rid):
    reg = apis.registry()
    for r in reg:
        if r["id"] == rid:
            r["enabled"] = not r.get("enabled", True)
            apis.save_registry(reg)
            return jsonify(ok=True, enabled=r["enabled"])
    return fail("Unknown API.", 404)


@app.post("/api/admin/apis/<rid>/move")
@auth.admin_required
def admin_apis_move(rid):
    d = request.get_json(silent=True) or {}
    step = -1 if int(d.get("dir", -1)) < 0 else 1
    reg = apis.registry()
    idx = next((i for i, r in enumerate(reg) if r["id"] == rid), None)
    if idx is None:
        return fail("Unknown API.", 404)
    j = idx + step
    while 0 <= j < len(reg) and reg[j]["type"] != reg[idx]["type"]:
        j += step
    if 0 <= j < len(reg):
        reg[idx], reg[j] = reg[j], reg[idx]
        apis.save_registry(reg)
    return jsonify(ok=True)


@app.post("/api/admin/apis/<rid>/test")
@auth.admin_required
def admin_apis_test(rid):
    rec = apis.get(rid)
    if not rec:
        return fail("Unknown API.", 404)
    return jsonify(chat.test_api(rec))


@app.post("/api/admin/apis/reset")
@auth.admin_required
def admin_apis_reset():
    p = store.RUNTIME / "apis.json"
    if p.exists():
        p.unlink()
    return jsonify(ok=True)


@app.put("/api/admin/data/<name>")
@auth.admin_required
def admin_data_put(name):
    if name not in DATA_NAMES:
        return fail("Unknown dataset.", 404)
    body = request.get_json(silent=True)
    if body is None or not isinstance(body, (list, dict)):
        return fail("Send valid JSON (a list or an object).")
    pub = store.save_data(name, body)
    return jsonify(ok=True, published=pub["ok"], note=("Live on GitHub Pages in about a minute."
                   if pub["ok"] else pub["reason"]))


@app.post("/api/cloud/gallery")
@auth.rate("cloud_gallery", 8, 60)
def cloud_gallery_upload():
    """Back up a generated gallery item to private Cloudflare R2 when configured."""
    if not store.cloud_configured():
        return fail("Persistent cloud storage is not configured.", 503)
    owner = str(request.form.get("owner") or "")
    if not re.fullmatch(r"[0-9a-fA-F-]{36}", owner):
        return fail("Invalid gallery owner ID.")
    try:
        import uuid
        uuid.UUID(owner)
    except ValueError:
        return fail("Invalid gallery owner ID.")
    f = request.files.get("file")
    if not f:
        return fail("Choose a gallery file.")
    ext_by_type = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
                   "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm",
                   "audio/mpeg": "mp3", "audio/wav": "wav"}
    ext = ext_by_type.get(f.mimetype)
    if not ext:
        return fail("Unsupported gallery file type.", 415)
    data = f.read()
    if not data or len(data) > 20 * 1024 * 1024:
        return fail("Gallery backup must be under 20 MB.", 413)
    object_id = str(uuid.uuid4())
    key = "gallery/" + owner.lower() + "/" + object_id + "." + ext
    response = store.cloud_request("PUT", "/v1/storage/" + key, data=data,
                                   content_type=f.mimetype, timeout=60)
    if response is None or not response.ok:
        return fail("Cloud gallery backup failed. Your local gallery copy is still available.", 502)
    return jsonify(ok=True, key=key, size=len(data), content_type=f.mimetype), 201


@app.get("/api/cloud/gallery")
@auth.rate("cloud_gallery_list", 30, 60)
def cloud_gallery_list():
    if not store.cloud_configured():
        return fail("Persistent cloud storage is not configured.", 503)
    owner = str(request.args.get("owner") or "")
    if not re.fullmatch(r"[0-9a-fA-F-]{36}", owner):
        return fail("Invalid gallery owner ID.")
    prefix = "gallery/" + owner.lower() + "/"
    response = store.cloud_request("GET", "/v1/storage?prefix=" + quote(prefix, safe=""), timeout=20)
    if response is None:
        return fail("Cloud gallery is unreachable.", 503)
    try:
        return jsonify(response.json()), response.status_code
    except ValueError:
        return fail("Cloud gallery returned invalid data.", 502)


@app.get("/api/cloud/gallery/<owner>/<filename>")
@auth.rate("cloud_gallery_read", 60, 60)
def cloud_gallery_read(owner, filename):
    if not re.fullmatch(r"[0-9a-fA-F-]{36}", owner) or not re.fullmatch(
            r"[0-9a-fA-F-]{36}\.(jpg|png|webp|gif|mp4|webm|mp3|wav)", filename, re.I):
        return fail("Invalid gallery object.", 400)
    key = "gallery/" + owner.lower() + "/" + filename
    response = store.cloud_request("GET", "/v1/storage/" + key, timeout=30)
    if response is None:
        return fail("Cloud gallery is unreachable.", 503)
    if not response.ok:
        return fail("Cloud gallery item was not found.", response.status_code)
    return Response(response.content, mimetype=response.headers.get("Content-Type", "application/octet-stream"),
                    headers={"Cache-Control": "private, max-age=60"})


@app.get("/api/admin/cloud/status")
@auth.admin_required
def admin_cloud_status():
    if not store.cloud_configured():
        return jsonify(ok=True, configured=False, connected=False, note="Set WONDER_CLOUD_URL and WONDER_CLOUD_TOKEN in backend secrets.")
    response = store.cloud_request("GET", "/health", timeout=8)
    if response is None:
        return jsonify(ok=True, configured=True, connected=False, note="Cloud Worker could not be reached.")
    try:
        data = response.json()
    except ValueError:
        data = {}
    return jsonify(ok=True, configured=True, connected=response.ok, cloud=data,
                   note="Cloud service connected." if response.ok else "Cloud health check failed.")


@app.get("/api/admin/cloud/storage")
@auth.admin_required
def admin_cloud_storage_list():
    prefix = request.args.get("prefix", "")[:100]
    response = store.cloud_request("GET", "/v1/storage?prefix=" + quote(prefix, safe=""), timeout=15)
    if response is None:
        return fail("Cloud storage is not configured or unreachable.", 503)
    try:
        data = response.json()
    except ValueError:
        return fail("Cloud storage returned an invalid response.", 502)
    return jsonify(data), response.status_code


@app.route("/api/admin/cloud/storage/<path:key>", methods=["GET", "DELETE"])
@auth.admin_required
def admin_cloud_storage_object(key):
    safe = "/".join(quote(part, safe="") for part in key.split("/"))
    response = store.cloud_request(request.method, "/v1/storage/" + safe, timeout=30)
    if response is None:
        return fail("Cloud storage is not configured or unreachable.", 503)
    if request.method == "DELETE":
        try:
            return jsonify(response.json()), response.status_code
        except ValueError:
            return fail("Cloud storage returned an invalid response.", 502)
    if not response.ok:
        try:
            return jsonify(response.json()), response.status_code
        except ValueError:
            return fail("Cloud storage file was not found.", response.status_code)
    content_type = response.headers.get("Content-Type", "application/octet-stream")
    return Response(response.content, mimetype=content_type, headers={"Cache-Control": "private, max-age=60"})

@app.post("/api/admin/upload")
@auth.admin_required
def admin_upload():
    f = request.files.get("file")
    if not f:
        return fail("Choose an image.")
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}.get(f.mimetype)
    if not ext:
        return fail("Only JPG, PNG, WEBP or GIF images.")
    data = f.read()
    if len(data) > 12 * 1024 * 1024:
        return fail("Image is over 12 MB.")
    slot = re.sub(r"[^a-z0-9-]", "", request.form.get("slot", "").lower())[:40]
    fname = f"{slot or 'upload'}-{int(time.time())}.{ext}"
    (store.UPLOADS / fname).write_bytes(data)
    cloud_saved = False
    if store.cloud_configured():
        cloud_response = store.cloud_request("PUT", "/v1/storage/uploads/" + fname,
                                             data=data, content_type=f.mimetype, timeout=45)
        cloud_saved = bool(cloud_response and cloud_response.ok)
    pub = store.gh_publish(f"images/uploads/{fname}", data, f"Wonder admin: upload {fname}")
    url = f"images/uploads/{fname}" if pub["ok"] else f"{public_base()}/media/{fname}"
    if slot:
        m = store.load_data("images", {}) or {}
        m[slot] = url
        store.save_data("images", m)
    return jsonify(ok=True, url=url, published=pub["ok"], cloud_stored=cloud_saved,
                   note=("Published to GitHub; live in about a minute." if pub["ok"] else pub["reason"]))




# ------------------------------------------------------ Learning Network ----
import learning_memory


@app.get("/api/learning/library")
@auth.rate("learning_library", 40, 60)
def learning_library_get():
    owner = learning_memory.valid_owner(request.args.get("owner"))
    if not owner:
        return fail("A valid local library profile is required.")
    try:
        return jsonify(ok=True, items=learning_memory.list_resources(owner),
                       memories=learning_memory.recall(owner, limit=20))
    except Exception as e:
        return fail("Could not load the learning library: " + str(e)[:180], 500)


@app.post("/api/learning/library")
@auth.rate("learning_save", 60, 60)
def learning_library_save():
    d = request.get_json(silent=True) or {}
    try:
        item = learning_memory.save_resource(d.get("owner"), d.get("item") or {},
                                             d.get("channel") or "Saved research")
        return jsonify(ok=True, item=item), 201
    except ValueError as e:
        return fail(str(e))
    except Exception as e:
        app.logger.exception("Learning resource save failed")
        return fail("Could not save this resource: " + str(e)[:160], 500)


@app.delete("/api/learning/library/<path:rid>")
@auth.rate("learning_delete", 30, 60)
def learning_library_delete(rid):
    try:
        removed = learning_memory.delete_resource(request.args.get("owner"), rid)
        return jsonify(ok=True, removed=removed)
    except ValueError as e:
        return fail(str(e))


@app.get("/api/learning/memory")
@auth.rate("learning_memory", 40, 60)
def learning_memory_get():
    try:
        owner = learning_memory.valid_owner(request.args.get("owner"))
        if not owner:
            return fail("A valid local library profile is required.")
        return jsonify(ok=True, memories=learning_memory.recall(
            owner, request.args.get("bot"), limit=30))
    except Exception as e:
        return fail("Could not recall bot memory: " + str(e)[:160], 500)


@app.post("/api/learning/bot")
@auth.rate("learning_bot", 12, 60)
def learning_bot_run():
    """Search channels, recall saved notes, synthesize with a configured AI, and remember the result."""
    d = request.get_json(silent=True) or {}
    owner = learning_memory.valid_owner(d.get("owner"))
    topic = str(d.get("topic") or "").strip()[:240]
    bot = str(d.get("bot") or "resource-scout")[:60]
    channel = str(d.get("channel") or "barAngel research")[:100]
    if not owner:
        return fail("A valid local library profile is required.")
    if len(topic) < 3:
        return fail("Enter a topic of at least three characters.")
    bot_profiles = {
        "resource-scout": ("Resource Scout", "Find and organise useful public videos, images, papers and learning resources. Do not claim to have watched videos or read full papers from snippets."),
        "video-scout": ("Open Video Discovery Scout", "Search the dedicated multi-platform video index across YouTube, PeerTube, Internet Archive, Vimeo, Dailymotion and public web sources. Prioritise educational engineering, documentaries, African innovation and practical skills. Return actual video URLs where available, label search pages separately, preserve channel and platform, and never claim a video was watched when only metadata was retrieved."),
        "gpu-scout": ("Free GPU & Model Scout", "Research open-weight video models and free GPU compute environments. Check live availability, hardware, license, quotas, queue, API, persistent storage and exact setup steps. Distinguish free demo quota from unlimited compute and never recommend a paid route as free."),
        "provider-doctor": ("Video Provider Doctor", "Diagnose the full Wonder AI video-generation path. Inspect provider readiness, enabled state, adapter support, endpoint, request schema, async polling, output URL, playback and fallback. Use exact test results and errors. Recommend code-level repairs and regression tests; do not claim success without a generated clip."),
        "study-tutor": ("Study Tutor", "Teach from first principles, connect the resources to prior learning, create a structured lesson, practical examples and revision questions."),
        "engineer-tutor": ("Engineer Study Tutor", "Teach at engineer level: derive principles, define assumptions, use mathematics and SI units, perform dimensional checks, model systems, compare design alternatives, explain calculations and validation. Distinguish theory, assumptions and verified results."),
        "technologist-tutor": ("Engineering Technologist Tutor", "Teach at technologist level: connect engineering principles to applied design, CAD/CAM, system integration, manufacturing processes, instrumentation, diagnostics, quality, testing, commissioning and optimisation. Include practical workflow and engineering judgement."),
        "technician-tutor": ("Engineering Technician Tutor", "Teach at technician level: identify components, tools and operating principles; explain inspection, measurement, installation, maintenance, repair and fault diagnosis. Use clear stepwise procedures and highlight when trained supervision and safety controls are required."),
        "source-analyst": ("Source Analyst", "Evaluate source identity, evidence quality, date, limitations and uncertainty. Distinguish source facts from interpretation."),
        "innovation-scout": ("barAngel Innovation Scout", "Connect credible research to useful African technology, engineering opportunities and safe prototype concepts. Separate established engineering from speculative ideas."),
        "bible-researcher": ("Bible Researcher", "Study biblical passages in context, compare translation/public-domain source details when supplied, distinguish scripture from interpretation, and do not fabricate quotations or references.")
    }
    name, instructions = bot_profiles.get(bot, bot_profiles["resource-scout"])
    try:
        search_source = "videos" if bot == "video-scout" else "all"
        found = search.run(topic, search_source)
        rows = list(found.get("ranked_results") or [])
        if not rows:
            for group in (found.get("results") or {}).values():
                rows.extend(group or [])
        rows = rows[:18]
        saved = []
        for item in rows:
            try:
                saved.append(learning_memory.save_resource(owner, item, channel))
            except ValueError:
                continue
        memories = learning_memory.recall(owner, bot=bot, limit=6)
        evidence = []
        for i, item in enumerate(rows, 1):
            evidence.append(f"[{i}] {item.get('title','Untitled')} | {item.get('source','web')} | {item.get('url','')}\n{item.get('snippet','')}")
        memory_text = "\n".join(f"- {m['topic']}: {m['note']}" for m in memories)
        prompt = (
            f"You are {name}, a persistent specialist bot in barAngel Wonder AI.\n"
            f"Mission: {instructions}\n"
            f"barAngel direction: practical knowledge, African innovation, engineering excellence, creative research, learning and useful technology.\n"
            f"Channel: {channel}. Research topic: {topic}.\n\n"
            f"RECALLED BOT MEMORY (previously saved notes; treat as context, not unquestionable truth):\n{memory_text or 'No earlier notes for this bot.'}\n\n"
            f"CURRENT SEARCH EVIDENCE (snippets/metadata only; not full source documents):\n"
            + ("\n\n".join(evidence) if evidence else "No search results returned.")
            + "\n\nCreate a useful response with: key findings; resources to open/watch; what can be learned; practical barAngel connections; limitations and next questions. Cite only supplied items as [1], [2], etc. Do not invent source details. End with a short MEMORY NOTE: paragraph containing durable learning preferences, concepts or project decisions worth recalling next time. Do not store secrets or sensitive personal data."
        )
        result = chat.route_chat(
            messages=[{"role": "user", "content": prompt}],
            mode="research" if bot in ("resource-scout", "source-analyst", "bible-researcher") else "study",
            agent={"id": "barangel-" + bot, "name": name, "instructions": instructions},
            web=False, max_tokens=2600, temperature=0.3)
        answer = result.get("reply", "")
        learning_memory.log_run(owner, bot, topic, answer)
        note = answer.split("MEMORY NOTE:", 1)[-1].strip() if "MEMORY NOTE:" in answer else ""
        if note:
            learning_memory.remember(owner, bot, topic, note, confidence=0.6)
        return jsonify(ok=True, bot=bot, name=name, topic=topic, answer=answer,
                       resources=saved, memories=learning_memory.recall(owner, bot=bot, limit=10),
                       source_errors=found.get("errors") or {}, evidence_count=len(rows),
                       provider=result.get("provider"), model=result.get("model"))
    except apis.AllFailed as e:
        return fail("Resources were searched and saved, but no AI model is available to run this bot. " + str(e)[:250], 502)
    except apis.ProviderError as e:
        return fail(str(e))
    except Exception as e:
        app.logger.exception("Learning bot run failed")
        return fail("Learning bot could not complete: " + str(e)[:180], 500)


# ------------------------------------------------------- Wonder Core Admin ----
@app.get("/api/admin/core/status")
@auth.admin_required
def admin_core_status():
    """Return safe architecture/provider readiness; never returns secret values."""
    try:
        pack = barangel_core.knowledge_pack()
        identity = pack.get("identity", {})
        providers = llm_engine.available_backends()
        services = {
            "web_search": bool(os.environ.get("BRAVE_SEARCH_KEY")),
            "youtube_data": bool(os.environ.get("YOUTUBE_KEY")),
            "github_publishing": bool(store.gh_conf()),
            "metricool": False,
            "gmail": False,
        }
        try:
            from integrations import _read_vault
            vault = _read_vault()
            services["metricool"] = bool(vault.get("metricool", {}).get("api_token"))
            services["gmail"] = bool(vault.get("gmail", {}).get("refresh_token"))
        except Exception:
            pass
        return jsonify(ok=True, version="1.0", identity=identity,
            project_count=len(barangel_core.project_status_index()),
            agent_count=len(agent_engine.all_agents()),
            providers=providers, services=services,
            architecture=llm_engine.architecture_status(),
            truth_labels=barangel_core.TRUTH_LABELS)
    except Exception as exc:
        app.logger.exception("Wonder Core status failed")
        return fail("Could not load Wonder Core status: " + str(exc)[:180], 500)


@app.get("/api/admin/core/agents")
@auth.admin_required
def admin_core_agents_get():
    return jsonify(ok=True, agents=agent_engine.all_agents())


@app.put("/api/admin/core/agents")
@auth.admin_required
def admin_core_agents_put():
    data = request.get_json(silent=True) or {}
    rows = data.get("agents")
    if not isinstance(rows, list) or len(rows) > 40:
        return fail("Provide an agents array with at most 40 custom agents.")
    clean = []
    seen = set()
    for row in rows:
        if not isinstance(row, dict):
            return fail("Every agent must be an object.")
        item = {k: str(row.get(k, "")).strip()[:4000] for k in ("id", "name", "role", "mode", "prompt", "notes")}
        if not item["id"].startswith("custom-") or not item["name"] or not item["prompt"]:
            return fail("Custom agents need a custom- ID, a name and an operating prompt.")
        if item["id"] in seen:
            return fail("Custom agent IDs must be unique.")
        if item["mode"] not in ("general", "research", "engineer", "study", "creative", "code", "faith", "write"):
            return fail("Unsupported agent mode: " + item["mode"])
        seen.add(item["id"])
        clean.append(item)
    try:
        store.write_json("barangel_agents.json", clean)
        published = store.gh_publish("runtime/barangel_agents.json",
            __import__("json").dumps(clean, ensure_ascii=False, indent=2).encode("utf-8"),
            "Wonder Admin: update custom barAngel agents")
        return jsonify(ok=True, saved=len(clean), persisted=bool(published.get("ok")),
                       persistence_note=published.get("reason", ""))
    except Exception as exc:
        return fail("Could not save agent registry: " + str(exc)[:180], 500)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 8000)), debug=False, threaded=True)


