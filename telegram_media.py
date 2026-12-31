"""Permissioned Telegram public-channel media connector for Wonder AI.

The connector searches only the public channels explicitly listed in
TELEGRAM_PUBLIC_CHANNELS. It never joins channels, bypasses access controls,
or searches private groups. Media is proxied only for those allow-listed
channels and only when the connected Telegram account can already access it.
"""
import io
import os
import re
from functools import lru_cache
from urllib.parse import quote

from flask import Blueprint, Response, jsonify, request, send_file

import auth

bp = Blueprint("telegram_media", __name__, url_prefix="/api/media/telegram")
MAX_STREAM_BYTES = 28 * 1024 * 1024
USERNAME_RE = re.compile(r"^[A-Za-z0-9_]{5,32}$")


def _channels():
    values = os.environ.get("TELEGRAM_PUBLIC_CHANNELS", "")
    result = []
    for raw in values.split(","):
        name = raw.strip().lstrip("@")
        if name and USERNAME_RE.fullmatch(name) and name.lower() not in {x.lower() for x in result}:
            result.append(name)
    return result[:40]


def _credentials():
    try:
        api_id = int(os.environ.get("TELEGRAM_API_ID", ""))
    except (TypeError, ValueError):
        api_id = 0
    api_hash = os.environ.get("TELEGRAM_API_HASH", "").strip()
    session = os.environ.get("TELEGRAM_SESSION", "").strip()
    return api_id, api_hash, session


def _client():
    api_id, api_hash, session = _credentials()
    if not (api_id and api_hash and session and _channels()):
        raise RuntimeError("Telegram is not configured. Add Telegram API credentials, a user session, and public channel usernames in backend environment variables.")
    try:
        from telethon.sync import TelegramClient
        from telethon.sessions import StringSession
    except ImportError as exc:
        raise RuntimeError("Telegram connector dependency is not installed. Deploy the updated requirements.") from exc
    client = TelegramClient(StringSession(session), api_id, api_hash,
                            request_retries=1, connection_retries=1,
                            timeout=12, flood_sleep_threshold=0)
    client.connect()
    if not client.is_user_authorized():
        client.disconnect()
        raise RuntimeError("Telegram session is not authorised. Recreate TELEGRAM_SESSION using your own Telegram account and keep it private.")
    return client


def _is_video(message):
    file = getattr(message, "file", None)
    mime = str(getattr(file, "mime_type", "") or "").lower()
    return bool(getattr(message, "video", None) or mime.startswith("video/"))


def _item(channel, message):
    file = getattr(message, "file", None)
    size = int(getattr(file, "size", 0) or 0)
    mime = str(getattr(file, "mime_type", "") or "video/mp4")
    title = (getattr(message, "message", None) or "").strip()
    if not title:
        title = "Telegram video"
    title = re.sub(r"\s+", " ", title)[:220]
    return {
        "id": str(message.id),
        "title": title,
        "snippet": title,
        "source": "telegram",
        "platform": "telegram",
        "channel": channel,
        "channel_name": "@" + channel,
        "url": "https://t.me/" + quote(channel) + "/" + str(message.id),
        "stream_url": "/api/media/telegram/stream/" + quote(channel) + "/" + str(message.id),
        "mime_type": mime,
        "size": size,
        "duration": getattr(file, "duration", None),
        "kind": "video",
        "rights_note": "Publisher-hosted Telegram media. Confirm the channel's permission before reusing or redistributing."
    }


@bp.get("/status")
@auth.rate("telegram_status", 30, 60)
def status():
    api_id, api_hash, session = _credentials()
    configured = bool(api_id and api_hash and session and _channels())
    return jsonify(ok=True, configured=configured,
                   channels=["@" + name for name in _channels()],
                   playback="in-site proxy for accessible videos in configured public channels",
                   note=("Ready to search configured public channels." if configured else
                         "Add Telegram API credentials, a private session string, and public channel usernames to backend environment variables. No secrets are returned."))


@bp.get("/search")
@auth.rate("telegram_search", 20, 60)
def search():
    query = str(request.args.get("q") or "").strip()[:160]
    if len(query) < 2:
        return jsonify(ok=True, results=[], channels=_channels(), note="Enter at least two characters.")
    try:
        limit = max(1, min(int(request.args.get("limit") or 18), 30))
    except (TypeError, ValueError):
        limit = 18
    client = None
    results = []
    errors = []
    try:
        client = _client()
        for channel in _channels():
            try:
                entity = client.get_entity(channel)
                for message in client.iter_messages(entity, search=query, limit=limit):
                    if not _is_video(message):
                        continue
                    item = _item(channel, message)
                    if item["size"] and item["size"] > MAX_STREAM_BYTES:
                        item["stream_url"] = ""
                        item["note"] = "Video exceeds the in-site preview limit; open it on Telegram."
                    results.append(item)
            except Exception as exc:
                errors.append("@" + channel + ": " + str(exc)[:120])
    except Exception as exc:
        return jsonify(ok=False, error=str(exc)[:300], results=[]), 503
    finally:
        if client:
            client.disconnect()
    results.sort(key=lambda row: row["id"], reverse=True)
    return jsonify(ok=True, results=results[:60], channels=_channels(),
                   source_count=len(_channels()), errors=errors[:8])


@bp.get("/stream/<channel>/<int:message_id>")
@auth.rate("telegram_stream", 12, 60)
def stream(channel, message_id):
    channel = str(channel or "").lstrip("@")
    if channel not in _channels() or message_id < 1:
        return jsonify(ok=False, error="This Telegram channel or message is not in the configured public-channel allowlist."), 404
    client = None
    try:
        client = _client()
        entity = client.get_entity(channel)
        message = client.get_messages(entity, ids=message_id)
        if not message or not _is_video(message):
            return jsonify(ok=False, error="This Telegram message is not an accessible video."), 404
        size = int(getattr(getattr(message, "file", None), "size", 0) or 0)
        if size and size > MAX_STREAM_BYTES:
            return jsonify(ok=False, error="This video is larger than the in-site preview limit. Open it in Telegram."), 413
        buffer = io.BytesIO()
        client.download_media(message, file=buffer)
        data = buffer.getvalue()
        if not data or len(data) > MAX_STREAM_BYTES:
            return jsonify(ok=False, error="Telegram video download was empty or exceeded the in-site preview limit."), 502
        mime = str(getattr(getattr(message, "file", None), "mime_type", "") or "video/mp4")
        if not mime.startswith("video/"):
            mime = "video/mp4"
        response = send_file(io.BytesIO(data), mimetype=mime, as_attachment=False,
                             download_name="wonder-telegram-" + str(message_id) + ".mp4",
                             conditional=True, max_age=60)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Cache-Control"] = "private, max-age=60"
        return response
    except Exception as exc:
        return jsonify(ok=False, error=("Telegram media could not be loaded: " + str(exc)[:220])), 502
    finally:
        if client:
            client.disconnect()
