"""Admin authentication (hashed password, signed tokens) + simple per-IP rate limiting."""
import os
import hmac
import time
import json
import base64
import hashlib
import secrets
from functools import wraps

from flask import request, jsonify

import store

ITER = 200_000
TOKEN_TTL = 12 * 3600


# ------------------------------------------------------------- passwords ----
def hash_password(pw: str, salt: str = None) -> str:
    salt = salt or secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), bytes.fromhex(salt), ITER).hex()
    return f"pbkdf2${ITER}${salt}${h}"


def verify_password(pw: str, stored: str) -> bool:
    try:
        _, it, salt, h = stored.split("$")
        calc = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), bytes.fromhex(salt), int(it)).hex()
        return hmac.compare_digest(calc, h)
    except Exception:
        return False


def current_hash() -> str:
    """A password changed inside Admin wins over the env var."""
    saved = store.read_json("admin.json", {}) or {}
    return saved.get("hash") or os.environ.get("ADMIN_PASSWORD_HASH", "")


def username() -> str:
    return os.environ.get("ADMIN_USERNAME", "barAngel")


def configured() -> bool:
    h = current_hash()
    return bool(h) and h != "CHANGE_ME" and h.startswith("pbkdf2$")


def set_password(new_pw: str) -> str:
    h = hash_password(new_pw)
    store.write_json("admin.json", {"hash": h, "changed": int(time.time())})
    return h


# ---------------------------------------------------------------- tokens ----
def _secret() -> bytes:
    s = os.environ.get("SECRET_KEY")
    if not s:  # stable fallback derived from the hash so tokens survive restarts
        s = hashlib.sha256((current_hash() + "barAngel").encode()).hexdigest()
    return s.encode()


def _b64(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode().rstrip("=")


def _unb64(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def make_token(user: str) -> str:
    payload = _b64(json.dumps({"u": user, "exp": int(time.time()) + TOKEN_TTL}).encode())
    sig = _b64(hmac.new(_secret(), payload.encode(), hashlib.sha256).digest())
    return f"{payload}.{sig}"


def check_token(tok: str):
    try:
        payload, sig = tok.split(".")
        good = _b64(hmac.new(_secret(), payload.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(sig, good):
            return None
        data = json.loads(_unb64(payload))
        return data if data.get("exp", 0) > time.time() else None
    except Exception:
        return None


def is_admin() -> bool:
    h = request.headers.get("Authorization", "")
    return h.startswith("Bearer ") and check_token(h[7:]) is not None


def admin_required(fn):
    @wraps(fn)
    def wrap(*a, **kw):
        if not is_admin():
            return jsonify(ok=False, error="Admin login required"), 401
        return fn(*a, **kw)
    return wrap


# ------------------------------------------------------------ rate limit ----
_hits = {}


def client_ip() -> str:
    xff = request.headers.get("X-Forwarded-For", "")
    return (xff.split(",")[0].strip() if xff else request.remote_addr) or "?"


def allow(bucket: str, per: int, window: int) -> bool:
    now = time.time()
    key = (bucket, client_ip())
    q = [t for t in _hits.get(key, []) if now - t < window]
    if len(q) >= per:
        _hits[key] = q
        return False
    q.append(now)
    _hits[key] = q
    if len(_hits) > 5000:  # crude memory guard
        for k in list(_hits)[:2500]:
            _hits.pop(k, None)
    return True


def rate(bucket: str, per: int, window: int):
    """Decorator. The signed-in owner is never limited."""
    def deco(fn):
        @wraps(fn)
        def wrap(*a, **kw):
            if not is_admin() and not allow(bucket, per, window):
                return jsonify(ok=False, error=f"Slow down - limit is {per} per {window // 60 or 1} min. Try again soon."), 429
            return fn(*a, **kw)
        return wrap
    return deco
