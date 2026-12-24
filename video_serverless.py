"""Video jobs that survive serverless hosting (Vercel).

No threads and no in-memory job list: submit the task to the provider, hand the
browser a signed ticket, and check the provider once on each poll.
"""
import base64
import hashlib
import hmac
import json
import time

import apis
import auth
from apis import http, check, bearer, resolve_base, key_of, note, active, first_url, ProviderError, AllFailed

MAX_AGE = 3600
FAILED = ("FAIL", "FAILED", "ERROR", "CANCELED", "CANCELLED")


# ---------------------------------------------------------------- tickets ----
def _sign(body):
    return hmac.new(auth._secret(), ("video." + body).encode(), hashlib.sha256).hexdigest()[:32]


def _pack(data):
    body = base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")
    return body + "." + _sign(body)


def _unpack(ticket):
    try:
        body, sig = ticket.split(".")
        if not hmac.compare_digest(sig, _sign(body)):
            return None
        data = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
        return data if time.time() - data["t"] < MAX_AGE else None
    except Exception:
        return None


# ----------------------------------------------------------------- submit ----
def _submit(rec, prompt, image):
    """Start a task and return what is needed to check it later."""
    kind, base, extra = rec["adapter"], resolve_base(rec), rec.get("extra") or {}
    if kind == "zai_video":
        body = {"model": rec["model"], "prompt": prompt}
        if image:
            body["image_url"] = image
        j = check(http("POST", base + "/videos/generations", headers=bearer(rec), json=body, timeout=40)).json()
        if j.get("id"):
            return {"id": j["id"]}
    elif kind == "fal_video":
        model = extra.get("i2v_model") if image else rec["model"]
        body = {"prompt": prompt}
        if image:
            body["image_url"] = image
        j = check(http("POST", f"{base}/{model}", headers={"Authorization": "Key " + key_of(rec)},
                       json=body, timeout=40)).json()
        if j.get("status_url") and j.get("response_url"):
            return {"s": j["status_url"], "r": j["response_url"]}
    elif kind == "replicate_video":
        model = extra.get("i2v_model") if image else rec["model"]
        inp = {"prompt": prompt}
        if image:
            inp["image"] = image
        j = check(http("POST", f"{base}/models/{model}/predictions", headers=bearer(rec),
                       json={"input": inp}, timeout=40)).json()
        if (j.get("urls") or {}).get("get"):
            return {"g": j["urls"]["get"]}
    elif kind == "agnes_video" and not image:
        j = check(http("POST", base + "/videos", headers=bearer(rec),
                       json={"model": rec["model"], "prompt": prompt}, timeout=40)).json()
        vid = j.get("video_id") or j.get("id") or (j.get("data") or {}).get("video_id")
        if vid:
            return {"id": vid}
    raise ProviderError("provider cannot take this job")


def start(prompt, image):
    errors = []
    for rec in active("video"):
        try:
            task = _submit(rec, prompt, image)
            return _pack({"p": rec["id"], "task": task, "t": int(time.time())})
        except Exception as e:
            note(rec, False, e)
            errors.append(f"{rec['name']}: {str(e)[:140]}")
    raise AllFailed(errors)


# ------------------------------------------------------------------ check ----
def _check(rec, task):
    """Return (state, url). state is running, done or failed."""
    kind = rec["adapter"]
    if kind == "zai_video":
        r = check(http("GET", f"{resolve_base(rec)}/async-result/{task['id']}", headers=bearer(rec), timeout=20)).json()
        state = str(r.get("task_status", "")).upper()
        if state == "SUCCESS":
            return "done", first_url(r.get("video_result"), (".mp4",))
    elif kind == "fal_video":
        h = {"Authorization": "Key " + key_of(rec)}
        state = str(check(http("GET", task["s"], headers=h, timeout=20)).json().get("status", "")).upper()
        if state == "COMPLETED":
            res = check(http("GET", task["r"], headers=h, timeout=20)).json()
            return "done", first_url(res, (".mp4",))
    elif kind == "replicate_video":
        r = check(http("GET", task["g"], headers=bearer(rec), timeout=20)).json()
        state = str(r.get("status", "")).upper()
        if state == "SUCCEEDED":
            out = r.get("output")
            return "done", out if isinstance(out, str) else first_url(out, (".mp4",))
    else:  # agnes_video
        poll = (rec.get("extra") or {}).get("poll_url")
        r = check(http("GET", poll, headers=bearer(rec), params={"video_id": task["id"]}, timeout=20)).json()
        url = first_url(r, (".mp4", ".webm", ".mov"))
        if url:
            return "done", url
        state = str(r.get("status", "")).upper()
    return ("failed" if state in FAILED else "running"), None


def status(ticket):
    data = _unpack(ticket)
    rec = data and next((r for r in apis.registry() if r["id"] == data["p"]), None)
    if not rec:
        return None
    out = {"id": ticket, "status": "running", "provider": rec["name"], "tried": [],
           "url": None, "error": None, "elapsed": int(time.time() - data["t"])}
    state, url = _check(rec, data["task"])
    if state == "done" and str(url or "").startswith("https://"):
        note(rec, True)
        out.update(status="done", url=url)
    elif state in ("done", "failed"):
        out.update(status="failed", error="The video provider could not finish this job. Try again.")
    return out
