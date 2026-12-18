"""Persistent barAngel Learning Network memory and resource library.

This stores curated resource metadata and bot learning notes, not model weights.
The AI models remain external providers; saved notes are retrieved as context later.
Use a persistent host disk or the configured cloud backup for survival across restarts.
"""
import json
import os
import sqlite3
import time
import uuid
from pathlib import Path

import store

DB = Path(os.environ.get("LEARNING_DB_PATH", str(Path(store.RUNTIME) / "learning.sqlite3")))


def _db():
    DB.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(str(DB), timeout=20)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA journal_mode=WAL")
    con.execute("""CREATE TABLE IF NOT EXISTS resources (
        owner TEXT NOT NULL, rid TEXT NOT NULL, channel TEXT NOT NULL,
        kind TEXT NOT NULL, source TEXT NOT NULL, title TEXT NOT NULL,
        url TEXT NOT NULL, payload TEXT NOT NULL, saved_at INTEGER NOT NULL,
        PRIMARY KEY(owner, rid))""")
    con.execute("""CREATE TABLE IF NOT EXISTS memories (
        owner TEXT NOT NULL, bot TEXT NOT NULL, topic TEXT NOT NULL,
        note TEXT NOT NULL, confidence REAL NOT NULL DEFAULT 0.5,
        updated_at INTEGER NOT NULL, uses INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY(owner, bot, topic))""")
    con.execute("""CREATE TABLE IF NOT EXISTS bot_runs (
        id TEXT PRIMARY KEY, owner TEXT NOT NULL, bot TEXT NOT NULL,
        topic TEXT NOT NULL, answer TEXT NOT NULL, created_at INTEGER NOT NULL)""")
    con.commit()
    return con


def valid_owner(owner):
    try:
        return str(uuid.UUID(str(owner)))
    except (ValueError, TypeError, AttributeError):
        return ""


def _resource_id(item):
    source = str(item.get("source") or "web")[:40]
    rid = str(item.get("id") or item.get("url") or item.get("title") or uuid.uuid4().hex)
    if source == "youtube":
        rid = "youtube:" + rid
    else:
        rid = source + ":" + rid
    return rid[:240]


def save_resource(owner, item, channel="Saved research"):
    owner = valid_owner(owner)
    if not owner or not isinstance(item, dict):
        raise ValueError("A valid library owner and resource object are required.")
    url = str(item.get("url") or "").strip()[:1800]
    title = str(item.get("title") or "Untitled resource").strip()[:300]
    if not url.startswith(("https://", "http://")):
        raise ValueError("Resource must have a public HTTP(S) source URL.")
    source = str(item.get("source") or "web")[:40]
    kind = "video" if source == "youtube" else "image" if source == "images" else "article"
    rid = _resource_id(item)
    payload = dict(item)
    payload.update(libraryId=rid, channel=str(channel or item.get("channel") or "Saved research")[:100],
                   kind=kind, savedAt=int(time.time() * 1000))
    con = _db()
    try:
        con.execute("""INSERT INTO resources(owner,rid,channel,kind,source,title,url,payload,saved_at)
            VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(owner,rid) DO UPDATE SET
            channel=excluded.channel,kind=excluded.kind,source=excluded.source,title=excluded.title,
            url=excluded.url,payload=excluded.payload,saved_at=excluded.saved_at""",
            (owner, rid, payload["channel"], kind, source, title, url,
             json.dumps(payload, ensure_ascii=False), int(time.time())))
        con.commit()
    finally:
        con.close()
    return payload


def list_resources(owner, limit=200):
    owner = valid_owner(owner)
    if not owner:
        raise ValueError("A valid library owner is required.")
    con = _db()
    try:
        rows = con.execute("SELECT payload FROM resources WHERE owner=? ORDER BY saved_at DESC LIMIT ?",
                           (owner, min(max(int(limit), 1), 500))).fetchall()
        return [json.loads(r["payload"]) for r in rows]
    finally:
        con.close()


def delete_resource(owner, rid):
    owner = valid_owner(owner)
    if not owner:
        raise ValueError("A valid library owner is required.")
    con = _db()
    try:
        cur = con.execute("DELETE FROM resources WHERE owner=? AND rid=?", (owner, str(rid)[:240]))
        con.commit()
        return cur.rowcount > 0
    finally:
        con.close()


def remember(owner, bot, topic, note, confidence=0.65):
    owner = valid_owner(owner)
    if not owner:
        raise ValueError("A valid library owner is required.")
    bot = str(bot or "study-tutor")[:60]
    topic = str(topic or "general").strip()[:180]
    note = str(note or "").strip()[:5000]
    if not note:
        return
    con = _db()
    try:
        con.execute("""INSERT INTO memories(owner,bot,topic,note,confidence,updated_at,uses)
            VALUES(?,?,?,?,?,?,0) ON CONFLICT(owner,bot,topic) DO UPDATE SET
            note=excluded.note,confidence=excluded.confidence,updated_at=excluded.updated_at""",
            (owner, bot, topic, note, min(max(float(confidence), 0.0), 1.0), int(time.time())))
        con.commit()
    finally:
        con.close()


def recall(owner, bot=None, limit=8):
    owner = valid_owner(owner)
    if not owner:
        raise ValueError("A valid library owner is required.")
    con = _db()
    try:
        if bot:
            rows = con.execute("""SELECT bot,topic,note,confidence,updated_at,uses FROM memories
                WHERE owner=? AND bot=? ORDER BY updated_at DESC LIMIT ?""",
                (owner, str(bot)[:60], min(max(int(limit), 1), 30))).fetchall()
        else:
            rows = con.execute("""SELECT bot,topic,note,confidence,updated_at,uses FROM memories
                WHERE owner=? ORDER BY updated_at DESC LIMIT ?""",
                (owner, min(max(int(limit), 1), 50))).fetchall()
        return [dict(r) for r in rows]
    finally:
        con.close()


def log_run(owner, bot, topic, answer):
    con = _db()
    try:
        con.execute("INSERT INTO bot_runs(id,owner,bot,topic,answer,created_at) VALUES(?,?,?,?,?,?)",
                    (uuid.uuid4().hex, valid_owner(owner), str(bot)[:60],
                     str(topic)[:180], str(answer)[:12000], int(time.time())))
        con.commit()
    finally:
        con.close()
