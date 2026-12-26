# barAngel Wonder AI: build plan

Checked on 24 December 2026 against `main` (commit c53f080) and the live Vercel project.

## Where it stands
| Area | Finding |
|---|---|
| Live site | `/api/health` answers, version 2.2.0 |
| Tests | 115 existing tests pass |
| Providers with keys | chat 6, image 6, voice 2, video 4 (keys present, generation not tested) |
| Video | Jobs are held in server memory, which is unreliable on Vercel |
| Keys | `HUNGGING_FACE` and `UNROUTER_KEY` are misspelled, so the app ignores them |
| Preview sites | Most keys are set for Production only, so previews cannot fully test |
| YouTube and Brave search | No keys set |
| Android work | `feature/wonder-native-core-v1` is not merged into `main` |

**"Fully functional" means:** on your phone, on the live site, you can chat, make an image, edit an image, send a voice note, make a video, sign in, and find your saved work again.

## GitHub is the home
- All code lives in `wandabarangel-max/barangel-wonder`.
- A merge into `main` publishes the screens to GitHub Pages (workflow `deploy-pages.yml`) and updates the live Vercel site.
- GitHub Pages serves only the screens. The AI features call the Python backend on Vercel, so keep the Vercel project.
- After each merge: open the repository's **Actions** tab, check that the Pages run is green, then test https://wandabarangel-max.github.io/barangel-wonder/#technology on your phone.
- If a run is red, open it, copy the error and give it to your coding AI.

## How to use this with a coding AI
1. On GitHub, upload `AGENTS.md` and this file to the repository root.
2. Connect a coding AI that can open pull requests on the repository.
3. Paste one step's prompt. Wait for the pull request.
4. Open the preview link, test on your phone, then merge. Then start the next step.

If something fails, paste the exact error and say: "Find the cause first and explain it before changing code."

## Step 1: configure backend keys safely (you, in Vercel)

Vercel > barangel-wonder > Settings > Environment Variables.

- Correct the provider variable names in the backend environment: use `HF_TOKEN` (not `HUNGGING_FACE`) and `UNOROUTER_KEY` (not `UNROUTER_KEY`) if those providers are intended to be enabled.
- Set a stable random `VIDEO_JOB_SECRET` for signed serverless video tickets. Keep it consistent across Production and any trusted Preview deployment that is used for video tests. `SECRET_KEY` is also accepted as a fallback.
- Keep real production provider credentials restricted to Production. If a Preview needs live provider testing, use separate, low-quota, revocable test keys only on trusted previews; do not expose production keys to unreviewed pull-request previews.
- Redeploy after changing environment variables, then check `/api/diagnostics` and `/api/health`.
- Video generation consumes provider credits where applicable. Test with short, low-cost jobs first.

Saved secret values cannot be read back, so copy them from each provider's dashboard when configuring them. Never paste secret values into source files, commits, pull-request comments or chat.

## Step 2: make video work on Vercel
The code for this step is in the pull request from `fix/video-vercel`. After you merge it, skip the prompt and do only "Your check".

**Prompt to paste:**

> Read AGENTS.md. Do Step 2 of WONDER-AI-PLAN.md. Create `video_serverless.py` and `tests/test_video_serverless.py` exactly as written there, apply the diff to `app.py` and `video.py`, run the tests, and open a pull request.

The idea: the server starts the job at the provider, gives your browser a signed ticket, and checks once each time the browser asks. Nothing needs to stay in memory.

**New file `video_serverless.py`**

```python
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
```

**New file `tests/test_video_serverless.py`**

```python
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import video_serverless as vs  # noqa: E402

REC = {"id": "zai-video", "name": "Z.AI", "adapter": "zai_video", "model": "cogvideox-flash",
       "base_url": "https://example.test/v4", "key_env": "ZAI_KEY", "extra": {}}


class Reply:
    ok, status_code = True, 200

    def __init__(self, data):
        self.data = data

    def json(self):
        return self.data


class VideoServerlessTests(unittest.TestCase):
    def test_submit_then_poll(self):
        replies = [Reply({"id": "task1"}), Reply({"task_status": "PROCESSING"}),
                   Reply({"task_status": "SUCCESS", "video_result": [{"url": "https://cdn.test/a.mp4"}]})]
        with patch.dict(os.environ, {"ZAI_KEY": "x"}), patch.object(vs, "active", return_value=[REC]), \
             patch.object(vs.apis, "registry", return_value=[REC]), \
             patch.object(vs, "http", side_effect=replies):
            ticket = vs.start("a lion", None)
            self.assertNotIn("/", ticket)
            self.assertEqual(vs.status(ticket)["status"], "running")
            done = vs.status(ticket)
        self.assertEqual((done["status"], done["url"]), ("done", "https://cdn.test/a.mp4"))

    def test_forged_ticket_is_rejected(self):
        ticket = vs._pack({"p": "zai-video", "task": {"id": "1"}, "t": 9999999999})
        self.assertIsNone(vs.status(ticket[:-1] + ("0" if ticket[-1] != "0" else "1")))
```

**Changes to existing files**

```diff
diff --git a/app.py b/app.py
index 8c648c6..00979b8 100644
--- a/app.py
+++ b/app.py
@@ -345,7 +345,11 @@ def api_video():
     if not prompt and not img:
         return fail("Describe the video or attach an image.")
     prompt = prompt or "Animate this image with natural, cinematic motion"
-    return jsonify(ok=True, job=video.start(prompt, img, public_base()))
+    try:
+        return jsonify(ok=True, job=video.start(prompt, img, public_base()))
+    except apis.AllFailed as e:
+        app.logger.warning("Video provider chain exhausted: %s", str(e)[:1200])
+        return fail("No video provider accepted the job. Check Admin -> API Manager.", 502)
 
 
 @app.get("/api/job/<jid>")
diff --git a/video.py b/video.py
index 5e9d718..0532aad 100644
--- a/video.py
+++ b/video.py
@@ -1,10 +1,12 @@
 """Video router: text->video and image->video as background jobs (they take 1-5 minutes)."""
+import os
 import time
 import uuid
 import threading
 from urllib.parse import quote, urlparse
 
 import apis
+import video_serverless
 from apis import (http, check, bearer, resolve_base, key_of, note, active, first_url, split_data_uri,
                   tmp_put, ProviderError, Unsupported, I2V_ADAPTERS, FALLBACK_DELAY)
 
@@ -245,6 +247,8 @@ def _run(jid, prompt, image, public_base):
 
 
 def start(prompt, image, public_base):
+    if os.environ.get("VERCEL"):
+        return video_serverless.start(prompt, image)
     now = time.time()
     for k in [k for k, v in JOBS.items() if now - v["created"] > 7200]:
         JOBS.pop(k, None)
@@ -256,6 +260,8 @@ def start(prompt, image, public_base):
 
 
 def status(jid):
+    if "." in jid:
+        return video_serverless.status(jid)
     j = JOBS.get(jid)
     if not j:
         return None
```

**Tested so far:** 117 tests pass with these changes, using imitation provider replies. No real video has been generated with this code.

**Your check:** on the preview, make one short text-to-video. Then try one from a small photo. Play and download both.

## Step 3: prove each feature
**Prompt:**

> Read AGENTS.md. Write `docs/FEATURE-CHECK.md`: a table of every button for chat, image, image edit, voice, video, sign-in and saved work, with the file and API route behind each. Do not change code.

Test each row on your phone and mark it pass or fail. Then, for each failure:

> Read AGENTS.md. Fix only this failure: [button, what you did, what you saw]. Add a test that fails before the fix.

## Step 4: search and YouTube
Add `YOUTUBE_KEY` and `BRAVE_SEARCH_KEY` in Vercel (check each service's current free limits first). Then:

> Read AGENTS.md. Test the search and YouTube screens against the live routes. Where a key is missing or a quota is used up, show a clear message instead of an empty screen.

## Step 5: accounts, saved work and safety
> Read AGENTS.md. Check sign-up, sign-in, saving chats and reloading them with Supabase. Compare the code with `supabase/schema.sql` and report any table without row level security or any route that trusts an ID sent by the browser. Report first; fix after I approve.

## Step 6: Android app
> Read AGENTS.md. Compare `feature/wonder-native-core-v1` with `main`. List what it adds, any conflicts and the risks. Do not merge.

## Step 7: tidy up, then grow
There are well over 100 branches. Delete merged ones gradually on GitHub. Then add bigger features (agent space, university, movie hub) one small pull request at a time.
