"""Private integrations for Metricool and Gmail.

Secrets are accepted only by authenticated Admin routes, encrypted at rest, and
never returned to the browser. The vault can be persisted as ciphertext in the
connected GitHub repository when GitHub publishing is configured.
"""
import base64
import hashlib
import json
import os
import secrets
import time
from datetime import datetime
from zoneinfo import ZoneInfo
from email.message import EmailMessage
from urllib.parse import urlencode

import requests
from cryptography.fernet import Fernet, InvalidToken
from flask import Blueprint, jsonify, redirect, request

import auth
import store

bp = Blueprint("integrations", __name__)
VAULT_FILE = "integrations-vault.json"
VAULT_REPO_PATH = "runtime/integrations-vault.json"
METRICOOL_BASE = "https://app.metricool.com/api"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GMAIL_BASE = "https://gmail.googleapis.com/gmail/v1/users/me"


def _cipher():
    secret = (os.environ.get("INTEGRATION_VAULT_KEY") or os.environ.get("SECRET_KEY") or "").strip()
    if len(secret) < 32:
        raise RuntimeError("Set a private INTEGRATION_VAULT_KEY (32+ characters) or SECRET_KEY before saving integrations.")
    key = base64.urlsafe_b64encode(hashlib.sha256(secret.encode("utf-8")).digest())
    return Fernet(key)


def _read_vault():
    item = store.read_json(VAULT_FILE, None)
    if not item:
        item = store.gh_get_json(VAULT_REPO_PATH, {}) or {}
    token = item.get("ciphertext") if isinstance(item, dict) else None
    if not token:
        return {}
    try:
        value = _cipher().decrypt(token.encode("ascii"))
        result = json.loads(value.decode("utf-8"))
        return result if isinstance(result, dict) else {}
    except (InvalidToken, ValueError, RuntimeError, json.JSONDecodeError):
        return {}


def _write_vault(value):
    encrypted = _cipher().encrypt(json.dumps(value, separators=(",", ":")).encode("utf-8")).decode("ascii")
    payload = {"version": 1, "ciphertext": encrypted, "updated_at": int(time.time())}
    store.write_json(VAULT_FILE, payload)
    persisted = False
    if store.gh_conf():
        published = store.gh_publish(VAULT_REPO_PATH, json.dumps(payload).encode("utf-8"),
                                     "Wonder Admin: update encrypted integrations vault")
        persisted = bool(published.get("ok"))
    return persisted


def _status(vault):
    m = vault.get("metricool", {})
    g = vault.get("gmail", {})
    try:
        _cipher()
        encryption_ready = True
    except RuntimeError:
        encryption_ready = False
    return {
        "ok": True,
        "metricool": {
            "configured": bool(m.get("api_token") and m.get("user_id") and m.get("blog_id")),
            "token_saved": bool(m.get("api_token")),
            "user_id_saved": bool(m.get("user_id")),
            "blog_id_saved": bool(m.get("blog_id")),
            "account": {"instagram": "bar_angel_fire", "tiktok": "barangel.7",
                        "youtube_channel_id": "UCw4Z3WORwen6IkGXq_Xv8aw", "youtube_api_configured": bool(os.environ.get("YOUTUBE_KEY"))}
        },
        "gmail": {
            "oauth_configured": bool(g.get("client_id") and g.get("client_secret")),
            "connected": bool(g.get("refresh_token")),
            "email": g.get("email", "")
        },
        "vault": {"encrypted": bool(vault), "encryption_ready": encryption_ready, "github_persistence_available": bool(store.gh_conf())}
    }


def _metricool_get(path, params=None):
    vault = _read_vault()
    cfg = vault.get("metricool", {})
    token, user_id, blog_id = cfg.get("api_token"), cfg.get("user_id"), cfg.get("blog_id")
    if not (token and user_id and blog_id):
        raise RuntimeError("Metricool API credentials are not configured in Admin → Integrations.")
    query = dict(params or {})
    query.update({"userId": user_id, "blogId": blog_id})
    response = requests.get(METRICOOL_BASE + path, params=query,
                            headers={"X-Mc-Auth": token, "Accept": "application/json"},
                            timeout=25)
    if response.status_code >= 400:
        detail = response.text[:350]
        raise RuntimeError("Metricool API returned HTTP " + str(response.status_code) + ": " + detail)
    return response.json()


def _gmail_access(vault):
    cfg = vault.get("gmail", {})
    refresh = cfg.get("refresh_token")
    if not (cfg.get("client_id") and cfg.get("client_secret") and refresh):
        raise RuntimeError("Gmail is not connected. Configure Google OAuth and press Connect Gmail.")
    response = requests.post(GOOGLE_TOKEN_URL, data={
        "client_id": cfg["client_id"], "client_secret": cfg["client_secret"],
        "refresh_token": refresh, "grant_type": "refresh_token"
    }, timeout=20)
    if not response.ok:
        raise RuntimeError("Google token refresh failed. Reconnect Gmail from Admin → Integrations.")
    data = response.json()
    if data.get("refresh_token"):
        cfg["refresh_token"] = data["refresh_token"]
        vault["gmail"] = cfg
        _write_vault(vault)
    return data["access_token"]


@bp.get("/api/integrations/status")
@auth.admin_required
def integrations_status():
    try:
        result = _status(_read_vault())
        base = (os.environ.get("PUBLIC_URL") or os.environ.get("RENDER_EXTERNAL_URL") or request.url_root).rstrip("/")
        result["gmail"]["redirect_uri"] = base + "/api/integrations/gmail/callback"
        return jsonify(result)
    except RuntimeError as exc:
        return jsonify(ok=False, error=str(exc)), 400


@bp.post("/api/integrations/config")
@auth.admin_required
def integrations_config():
    data = request.get_json(silent=True) or {}
    vault = _read_vault()
    metricool = vault.setdefault("metricool", {})
    gmail = vault.setdefault("gmail", {})
    for key in ("api_token", "user_id", "blog_id"):
        value = str(data.get("metricool_" + key, "") or "").strip()
        if value:
            metricool[key] = value
    for key in ("client_id", "client_secret"):
        value = str(data.get("google_" + key, "") or "").strip()
        if value:
            gmail[key] = value
    if metricool.get("user_id") and not metricool["user_id"].isdigit():
        return jsonify(ok=False, error="Metricool user ID must contain digits only."), 400
    if metricool.get("blog_id") and not metricool["blog_id"].isdigit():
        return jsonify(ok=False, error="Metricool brand ID must contain digits only."), 400
    try:
        persisted = _write_vault(vault)
        return jsonify(ok=True, saved=True, persisted=persisted,
                       message="Integration settings encrypted and saved. Secret values are not returned.")
    except RuntimeError as exc:
        return jsonify(ok=False, error=str(exc)), 400


@bp.get("/api/integrations/metricool/test")
@auth.admin_required
def metricool_test():
    try:
        data = _metricool_get("/admin/simpleProfiles")
        rows = data if isinstance(data, list) else data.get("data", data.get("profiles", [])) if isinstance(data, dict) else []
        return jsonify(ok=True, connected=True, brand_count=len(rows or []),
                       brands=[{"id": str(x.get("id") or x.get("blogId") or ""),
                                "name": str(x.get("name") or x.get("label") or x.get("brandName") or "Metricool brand")}
                               for x in (rows or [])[:20] if isinstance(x, dict)])
    except Exception as exc:
        return jsonify(ok=False, connected=False, error=str(exc)), 502


@bp.get("/api/integrations/metricool/insights")
@auth.admin_required
def metricool_insights():
    start = (request.args.get("from") or "").strip()
    end = (request.args.get("to") or "").strip()
    timezone = (request.args.get("timezone") or "Africa/Kampala").strip()
    if not start or not end or len(start) > 40 or len(end) > 40:
        return jsonify(ok=False, error="Provide from and to dates in ISO 8601 format."), 400
    params = {"from": start, "to": end, "timezone": timezone}
    paths = {
        "instagram_feed_posts": "/v2/analytics/posts/instagram",
        "instagram_reels": "/v2/analytics/reels/instagram",
        "instagram_stories": "/v2/analytics/stories/instagram",
        "tiktok_videos": "/v2/analytics/posts/tiktok"
    }
    results, errors = {}, {}
    for name, path in paths.items():
        try:
            payload = _metricool_get(path, params)
            if isinstance(payload, dict):
                rows = payload.get("data") or payload.get("items") or payload.get("result") or []
            else:
                rows = payload
            results[name] = rows if isinstance(rows, list) else []
        except Exception as exc:
            results[name] = []
            errors[name] = str(exc)[:350]
    youtube_key = os.environ.get("YOUTUBE_KEY", "").strip()
    if youtube_key:
        try:
            channel_id = os.environ.get("YOUTUBE_CHANNEL_ID", "UCw4Z3WORwen6IkGXq_Xv8aw")
            search_response = requests.get("https://www.googleapis.com/youtube/v3/search",
                params={"part": "snippet", "channelId": channel_id, "order": "date",
                        "type": "video", "maxResults": 10, "key": youtube_key}, timeout=20)
            search_response.raise_for_status()
            ids = [x.get("id", {}).get("videoId") for x in search_response.json().get("items", [])]
            ids = [x for x in ids if x]
            if ids:
                video_response = requests.get("https://www.googleapis.com/youtube/v3/videos",
                    params={"part": "snippet,statistics,contentDetails", "id": ",".join(ids),
                            "key": youtube_key}, timeout=20)
                video_response.raise_for_status()
                results["youtube_videos"] = video_response.json().get("items", [])
            else:
                results["youtube_videos"] = []
        except Exception as exc:
            results["youtube_videos"] = []
            errors["youtube_videos"] = str(exc)[:350]
    else:
        results["youtube_videos"] = []
        errors["youtube_videos"] = "YOUTUBE_KEY is not configured on the backend."

    counts = {key: len(value) for key, value in results.items()}
    return jsonify(ok=True, from_date=start, to_date=end, timezone=timezone,
                   counts=counts, content=results, errors=errors,
                   note="Instagram feed posts, reels and stories are reported separately. TikTok content is reported as videos.")


@bp.get("/api/integrations/metricool/schedule")
@auth.admin_required
def metricool_schedule():
    start = (request.args.get("start") or "").strip()
    end = (request.args.get("end") or "").strip()
    timezone = (request.args.get("timezone") or "Africa/Kampala").strip()
    if not start or not end or len(start) > 40 or len(end) > 40:
        return jsonify(ok=False, error="Provide start and end dates in ISO 8601 format."), 400
    try:
        payload = _metricool_get("/v2/scheduler/posts", {"start": start, "end": end, "timezone": timezone})
        rows = payload.get("data") or payload.get("items") or payload.get("result") or [] if isinstance(payload, dict) else payload
        return jsonify(ok=True, posts=rows if isinstance(rows, list) else [], timezone=timezone)
    except Exception as exc:
        return jsonify(ok=False, error=str(exc)), 502


@bp.get("/api/integrations/gmail/start")
@auth.admin_required
def gmail_start():
    vault = _read_vault()
    cfg = vault.get("gmail", {})
    if not (cfg.get("client_id") and cfg.get("client_secret")):
        return jsonify(ok=False, error="Add Google OAuth Client ID and Client Secret first."), 400
    base = (os.environ.get("PUBLIC_URL") or os.environ.get("RENDER_EXTERNAL_URL") or request.url_root).rstrip("/")
    redirect_uri = base + "/api/integrations/gmail/callback"
    state = secrets.token_urlsafe(32)
    cfg["oauth_state"] = state
    cfg["oauth_state_at"] = int(time.time())
    cfg["redirect_uri"] = redirect_uri
    vault["gmail"] = cfg
    try:
        _write_vault(vault)
    except RuntimeError as exc:
        return jsonify(ok=False, error=str(exc)), 400
    scopes = "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.compose"
    query = urlencode({"client_id": cfg["client_id"], "redirect_uri": redirect_uri,
                       "response_type": "code", "scope": scopes, "access_type": "offline",
                       "prompt": "consent", "include_granted_scopes": "true", "state": state})
    return jsonify(ok=True, url=GOOGLE_AUTH_URL + "?" + query, redirect_uri=redirect_uri)


@bp.get("/api/integrations/gmail/callback")
def gmail_callback():
    state = request.args.get("state", "")
    code = request.args.get("code", "")
    vault = _read_vault()
    cfg = vault.get("gmail", {})
    expected = cfg.get("oauth_state", "")
    created = int(cfg.get("oauth_state_at") or 0)
    if not state or not expected or not secrets.compare_digest(state, expected) or time.time() - created > 600:
        return "Gmail connection failed: invalid or expired authorization state.", 400
    if request.args.get("error"):
        return "Gmail authorization was cancelled or denied. You can close this page.", 400
    response = requests.post(GOOGLE_TOKEN_URL, data={
        "code": code, "client_id": cfg["client_id"], "client_secret": cfg["client_secret"],
        "redirect_uri": cfg["redirect_uri"], "grant_type": "authorization_code"
    }, timeout=20)
    if not response.ok:
        return "Google token exchange failed. Check the OAuth redirect URI and credentials.", 400
    token = response.json()
    if token.get("refresh_token"):
        cfg["refresh_token"] = token["refresh_token"]
    cfg.pop("oauth_state", None)
    cfg.pop("oauth_state_at", None)
    access = token.get("access_token", "")
    profile = requests.get(GMAIL_BASE + "/profile",
                           headers={"Authorization": "Bearer " + access}, timeout=20)
    if profile.ok:
        cfg["email"] = profile.json().get("emailAddress", "")
    vault["gmail"] = cfg
    _write_vault(vault)
    return "<!doctype html><meta name='viewport' content='width=device-width'><title>Gmail connected</title><main style='font:16px system-ui;max-width:520px;margin:12vh auto;padding:24px'><h2>Gmail connected to Wonder AI</h2><p>Authorization was successful. You can close this page and return to Admin → Integrations.</p></main>"


@bp.get("/api/integrations/gmail/profile")
@auth.admin_required
def gmail_profile():
    try:
        vault = _read_vault()
        access = _gmail_access(vault)
        response = requests.get(GMAIL_BASE + "/profile",
                                 headers={"Authorization": "Bearer " + access}, timeout=20)
        response.raise_for_status()
        return jsonify(ok=True, profile=response.json())
    except Exception as exc:
        return jsonify(ok=False, error=str(exc)), 502


@bp.get("/api/integrations/gmail/search")
@auth.admin_required
def gmail_search():
    query = (request.args.get("q") or "").strip()[:240]
    if not query:
        return jsonify(ok=False, error="Enter a Gmail search query."), 400
    try:
        access = _gmail_access(_read_vault())
        headers = {"Authorization": "Bearer " + access}
        response = requests.get(GMAIL_BASE + "/messages",
                                params={"q": query, "maxResults": 10}, headers=headers, timeout=20)
        response.raise_for_status()
        messages = response.json().get("messages", [])
        items = []
        for item in messages[:10]:
            detail = requests.get(GMAIL_BASE + "/messages/" + item["id"],
                                  params={"format": "metadata", "metadataHeaders": ["Subject", "From", "Date"]},
                                  headers=headers, timeout=15)
            if detail.ok:
                msg = detail.json()
                headers_map = {h.get("name", "").lower(): h.get("value", "") for h in msg.get("payload", {}).get("headers", [])}
                items.append({"id": msg.get("id"), "threadId": msg.get("threadId"),
                              "subject": headers_map.get("subject", "(no subject)"),
                              "from": headers_map.get("from", ""), "date": headers_map.get("date", ""),
                              "snippet": msg.get("snippet", "")})
        return jsonify(ok=True, messages=items)
    except Exception as exc:
        return jsonify(ok=False, error=str(exc)), 502


@bp.post("/api/integrations/gmail/draft")
@auth.admin_required
def gmail_draft():
    data = request.get_json(silent=True) or {}
    to = str(data.get("to") or "").strip()
    subject = str(data.get("subject") or "").strip()[:250]
    body = str(data.get("body") or "").strip()[:20000]
    if not to or "@" not in to or not subject or not body:
        return jsonify(ok=False, error="A valid recipient, subject and message body are required."), 400
    try:
        access = _gmail_access(_read_vault())
        message = EmailMessage()
        message["To"] = to
        message["Subject"] = subject
        message.set_content(body)
        raw = base64.urlsafe_b64encode(message.as_bytes()).decode("ascii").rstrip("=")
        response = requests.post(GMAIL_BASE + "/drafts",
                                 headers={"Authorization": "Bearer " + access,
                                          "Content-Type": "application/json"},
                                 json={"message": {"raw": raw}}, timeout=20)
        response.raise_for_status()
        return jsonify(ok=True, draft=response.json())
    except Exception as exc:
        return jsonify(ok=False, error=str(exc)), 502


@bp.post("/api/integrations/metricool/draft")
@auth.admin_required
def metricool_create_draft():
    """Create a Metricool planner draft; this route never publishes automatically."""
    data = request.get_json(silent=True) or {}
    text_value = str(data.get("text") or "").strip()
    providers_in = data.get("providers") or []
    allowed = {"facebook", "instagram", "tiktok"}
    providers = []
    for item in providers_in:
        network = str(item or "").strip().lower()
        if network in allowed and network not in providers:
            providers.append(network)
    date_time = str(data.get("dateTime") or "").strip()
    timezone = str(data.get("timezone") or "Africa/Kampala").strip()
    media = data.get("media") or []
    if not text_value or len(text_value) > 5000:
        return jsonify(ok=False, error="Post text is required and must be 5,000 characters or fewer."), 400
    if not providers:
        return jsonify(ok=False, error="Select at least one social network."), 400
    if not date_time:
        return jsonify(ok=False, error="Choose a planner date and time."), 400
    try:
        zone = ZoneInfo(timezone)
        scheduled = datetime.fromisoformat(date_time)
        if scheduled.tzinfo is None:
            scheduled = scheduled.replace(tzinfo=zone)
        if scheduled <= datetime.now(zone):
            return jsonify(ok=False, error="Choose a future date and time."), 400
    except Exception:
        return jsonify(ok=False, error="The date/time or timezone is invalid."), 400
    if not isinstance(media, list) or len(media) > 10:
        return jsonify(ok=False, error="Media must be a list of up to 10 public HTTPS URLs."), 400
    clean_media = []
    for value in media:
        url = str(value or "").strip()
        parsed = urlparse(url)
        if parsed.scheme != "https" or not parsed.netloc or len(url) > 2000:
            return jsonify(ok=False, error="Every media item must be a public HTTPS URL."), 400
        clean_media.append(url)
    if any(n in providers for n in ("instagram", "tiktok")) and not clean_media:
        return jsonify(ok=False, error="Instagram and TikTok posts need at least one public media URL. Facebook text-only posts are supported."), 400
    body = {
        "publicationDate": {"dateTime": scheduled.astimezone(zone).strftime("%Y-%m-%dT%H:%M:%S"),
                            "timezone": timezone},
        "text": text_value,
        "providers": [{"network": n} for n in providers],
        "media": clean_media,
        "draft": True,
        "autoPublish": False
    }
    if "facebook" in providers:
        body["facebookData"] = {"type": "POST"}
    if "instagram" in providers:
        body["instagramData"] = {"type": "POST", "showReelOnFeed": True}
    if "tiktok" in providers:
        body["tiktokData"] = {"privacyOption": "SELF_ONLY"}
    try:
        vault = _read_vault()
        cfg = vault.get("metricool", {})
        token, user_id, blog_id = cfg.get("api_token"), cfg.get("user_id"), cfg.get("blog_id")
        if not (token and user_id and blog_id):
            raise RuntimeError("Metricool API credentials are not configured in Admin → Integrations.")
        response = requests.post(
            METRICOOL_BASE + "/v2/scheduler/posts",
            params={"userId": user_id, "blogId": blog_id},
            headers={"X-Mc-Auth": token, "Accept": "application/json",
                     "Content-Type": "application/json"},
            json=body, timeout=30)
        if response.status_code >= 400:
            raise RuntimeError("Metricool API returned HTTP " + str(response.status_code) + ": " + response.text[:350])
        return jsonify(ok=True, draft=response.json(),
                       note="Saved to Metricool as a draft. Nothing was published.")
    except Exception as exc:
        return jsonify(ok=False, error=str(exc)), 502
