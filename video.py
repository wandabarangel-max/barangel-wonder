"""Video router: text->video and image->video as background jobs (they take 1-5 minutes)."""
import os
import time
import uuid
import threading
import requests
from urllib.parse import quote, urlparse

import apis
import video_serverless
from apis import (http, check, bearer, resolve_base, key_of, note, active, first_url, split_data_uri,
                  tmp_put, ProviderError, Unsupported, I2V_ADAPTERS, FALLBACK_DELAY)

JOBS = {}
MAX_WAIT = 480


def _video_url(value):
    parsed = urlparse(str(value or ""))
    if parsed.scheme not in ("https", "http") or not parsed.netloc:
        raise ProviderError("provider returned an invalid video URL")
    return str(value)


def _poll(step, timeout=MAX_WAIT, every=4):
    t0 = time.time()
    while time.time() - t0 < timeout:
        done, val = step()
        if done:
            return val
        time.sleep(every)
    raise ProviderError("video timed out")


# ------------------------------------------------------------- adapters ----
def kaggle_worker_video(rec, prompt, image_url, job):
    """Submit to the user's authenticated Kaggle GPU worker and poll its job."""
    if image_url:
        raise Unsupported("Kaggle Wan worker currently supports text-to-video only.")
    task = video_serverless._submit(rec, prompt, image_url,
                                    time.monotonic() + 28,
                                    job.get("duration", 4), job.get("quality", "standard"))
    deadline = time.monotonic() + MAX_WAIT
    while time.monotonic() < deadline:
        try:
            state, url = video_serverless._check(rec, task)
        except (requests.exceptions.ReadTimeout, requests.exceptions.ConnectionError):
            state, url = "running", None
        if state == "done" and url:
            return url
        if state == "failed":
            raise ProviderError("Kaggle GPU worker generation failed.")
        time.sleep(4)
    raise ProviderError("Kaggle GPU worker timed out. Check that the Kaggle notebook is still running.")


def hf_ltx_video(rec, prompt, image_url, job):
    """Use the live-tested LTX Video distilled Gradio Space on free ZeroGPU."""
    task = video_serverless._submit(rec, prompt, image_url,
                                    time.monotonic() + 28,
                                    job.get("duration", 2), job.get("quality", "standard"))
    deadline = time.monotonic() + MAX_WAIT
    while time.monotonic() < deadline:
        try:
            state, url = video_serverless._check(rec, task)
        except (requests.exceptions.ReadTimeout, requests.exceptions.ConnectionError):
            state, url = "running", None
        if state == "done" and url:
            return url
        if state == "failed":
            raise ProviderError("LTX ZeroGPU generation failed.")
        time.sleep(3)
    raise ProviderError("LTX ZeroGPU generation timed out.")


def hf_space_video(rec, prompt, image_url, job):
    """Free public Hugging Face ZeroGPU T2V-Turbo queue adapter."""
    if image_url:
        raise Unsupported("This free ZeroGPU model currently supports text-to-video only.")
    base = resolve_base(rec).rstrip("/")
    headers = {"Content-Type": "application/json"}
    token = os.environ.get("HF_TOKEN", "").strip()
    if token:
        headers["Authorization"] = "Bearer " + token
    extra = rec.get("extra") or {}
    if extra.get("data_mode") == "latte":
        data = [prompt, "DDIM", 7.5, 100, 512, 512, 16, 20]
    else:
        data = [prompt, 7.5, 0.5, int(extra.get("steps") or 8),
                int(extra.get("frames") or 32), 0, True, "bf16"]
    api_name = str(extra.get("api_name") or "predict")
    submitted = check(http("POST", base + "/gradio_api/call/" + api_name,
                           headers=headers, json={"data": data}, timeout=30)).json()
    event_id = submitted.get("event_id")
    if not event_id:
        raise ProviderError("Hugging Face ZeroGPU did not return a queue event ID.")

    def step():
        response = http("GET", base + "/gradio_api/call/" + api_name + "/" + quote(str(event_id), safe=""),
                        headers={**headers, "Accept": "text/event-stream"},
                        timeout=(4, 20), stream=True, allow_redirects=False)
        try:
            check(response)
            response.encoding = "utf-8"
            event = ""
            for raw in response.iter_lines(decode_unicode=True):
                if not raw:
                    continue
                if raw.startswith("event:"):
                    event = raw[6:].strip().lower()
                elif raw.startswith("data:"):
                    payload_text = raw[5:].strip()
                    if event in ("error", "failed"):
                        raise ProviderError("Hugging Face ZeroGPU generation failed: " + payload_text[:180])
                    if event in ("complete", "done"):
                        try:
                            payload = __import__("json").loads(payload_text)
                        except Exception:
                            payload = payload_text
                        values = payload.get("data") if isinstance(payload, dict) else payload
                        first = values[0] if isinstance(values, list) and values else values
                        if isinstance(first, dict):
                            url, path = first.get("url"), first.get("path")
                        else:
                            path = first if isinstance(first, str) else None
                            url = path if path and path.startswith("https://") else None
                        if url and str(url).startswith("/"):
                            url = base + str(url)
                        if not url and path:
                            url = (base + path if str(path).startswith("/gradio_api/file=")
                                   else base + "/gradio_api/file=" + quote(str(path), safe="/"))
                        parsed = urlparse(url or "")
                        host = urlparse(base).hostname
                        if parsed.scheme != "https" or not parsed.hostname or not (parsed.hostname == host or parsed.hostname.endswith(".hf.space")):
                            raise ProviderError("Hugging Face ZeroGPU returned an unexpected media URL.")
                        return True, url
            return False, None
        except (requests.exceptions.ReadTimeout, requests.exceptions.ConnectionError):
            return False, None
        finally:
            response.close()

    return _poll(step, timeout=MAX_WAIT, every=2)


def zai_video(rec, prompt, image_url, job):
    base = resolve_base(rec)
    body = {"model": rec["model"], "prompt": prompt}
    if image_url:
        body["image_url"] = image_url
    body.update(rec.get("extra") or {})
    j = check(http("POST", base + "/videos/generations", headers=bearer(rec), json=body)).json()
    tid = j.get("id") or j.get("request_id") or j.get("task_id")
    if not tid:
        raise ProviderError("no task id: " + str(j)[:200])

    def step():
        r = check(http("GET", f"{base}/async-result/{tid}", headers=bearer(rec))).json()
        st = str(r.get("task_status") or r.get("status") or "").upper()
        if st in ("SUCCESS", "SUCCEED", "COMPLETED"):
            vr = r.get("video_result") or []
            if isinstance(vr, dict):
                vr = [vr]
            output = r.get("output") or {}
            url = ((vr[0].get("url") if vr and isinstance(vr[0], dict) else None)
                   or (output.get("url") if isinstance(output, dict) else None)
                   or first_url(r, (".mp4",)))
            if not url:
                raise ProviderError("finished without a video url")
            return True, url
        if st in ("FAIL", "FAILED", "ERROR", "CANCELLED", "CANCELED"):
            raise ProviderError("task failed: " + str(r)[:200])
        return False, None

    return _poll(step)


def agnes_video(rec, prompt, image_url, job):
    extra = dict(rec.get("extra") or {})
    poll_url = extra.pop("poll_url", None) or resolve_base(rec).rsplit("/v1", 1)[0] + "/agnesapi"
    body = {"model": rec["model"], "prompt": prompt}
    if image_url:
        body["image_url"] = image_url
    body.update(extra.pop("body", {}) or {})
    j = check(http("POST", resolve_base(rec) + "/videos", headers=bearer(rec), json=body)).json()
    vid = j.get("video_id") or j.get("id") or (j.get("data") or {}).get("video_id")
    if not vid:
        raise ProviderError("no video_id: " + str(j)[:200])

    def step():
        r = check(http("GET", poll_url, headers=bearer(rec), params={"video_id": vid})).json()
        url = first_url(r, (".mp4", ".webm", ".mov"))
        if url:
            return True, url
        st = ""
        if isinstance(r, dict):
            v = r.get("video")
            st = str(r.get("status") or r.get("state") or (v.get("status") if isinstance(v, dict) else "") or "").lower()
        if st in ("failed", "error", "cancelled", "canceled"):
            raise ProviderError("task failed: " + str(r)[:200])
        return False, None

    return _poll(step)


def fal_video(rec, prompt, image, job):
    extra = rec.get("extra") or {}
    model = extra.get("i2v_model") if image else rec["model"]
    if not model:
        raise Unsupported("no image->video model set")
    h = {"Authorization": "Key " + key_of(rec)}
    body = {"prompt": prompt}
    if image:
        body[extra.get("image_field") or "image_url"] = image
    duration_field = extra.get("duration_field")
    if duration_field and job.get("duration"):
        maximum = int(extra.get("max_duration") or 45)
        body[duration_field] = max(3, min(int(job["duration"]), maximum))
    for field in ("resolution", "aspect_ratio", "audio", "generate_audio",
                  "prompt_expansion_mode", "enable_safety_checker"):
        if field in extra:
            body[field] = extra[field]
    if rec.get("id") == "fal-h3-max-video":
        body["resolution"] = {"draft": "480P", "standard": "768P", "high": "1080P"}.get(
            str(job.get("quality") or "standard"), "768P")
    j = check(http("POST", f"{resolve_base(rec)}/{model}", headers=h, json=body)).json()
    status_url, resp_url = j.get("status_url"), j.get("response_url")
    if not status_url or not resp_url:
        raise ProviderError("fal queue gave no status url: " + str(j)[:200])

    def step():
        s = check(http("GET", status_url, headers=h)).json()
        state = str(s.get("status") or "").upper()
        if state in ("FAILED", "ERROR", "CANCELLED", "CANCELED"):
            raise ProviderError("fal task failed: " + str(s)[:200])
        if state == "COMPLETED":
            res = check(http("GET", resp_url, headers=h)).json()
            url = (res.get("video") or {}).get("url") or first_url(res, (".mp4",))
            if not url:
                raise ProviderError("fal finished without a video: " + str(res)[:200])
            return True, _video_url(url)
        return False, None

    return _poll(step)


def pollinations_video(rec, prompt, image, job):
    """Generate an MP4 via Pollinations and serve it through this backend."""
    if image:
        raise Unsupported("Pollinations image-to-video is not enabled in this adapter yet")
    params = {"model": rec["model"], "duration": max(3, min(int(job.get("duration") or (rec.get("extra") or {}).get("duration", 5)), int((rec.get("extra") or {}).get("max_duration") or 5)))}
    r = check(http("GET", resolve_base(rec) + "/video/" + quote(prompt, safe=""),
                   headers=bearer(rec), params=params, timeout=(20, MAX_WAIT)))
    mime = (r.headers.get("Content-Type") or "").split(";")[0].lower()
    if not mime.startswith("video/"):
        raise ProviderError("Pollinations returned a non-video response")
    if len(r.content) > 80 * 1024 * 1024:
        raise ProviderError("Generated video exceeds the 80 MB backend limit")
    tid = apis.tmp_put(r.content, mime)
    return f"{job['public_base']}/media/tmp/{tid}"


def modelscope_video(rec, prompt, image_url, job):
    """Hosted Wan 2.2 text-to-video / image-to-video via ModelScope async inference."""
    base = resolve_base(rec)
    extra = rec.get("extra") or {}
    model = extra.get("i2v_model") if image_url else rec["model"]
    if not model:
        raise Unsupported("ModelScope image-to-video model is not configured")
    body = {
        "model": model,
        "prompt": prompt,
        "size": str(extra.get("size") or "768x1280"),
        "duration": max(2, min(int(job.get("duration") or extra.get("duration", 3)), 8)),
        "steps": {"draft": 12, "standard": 20, "high": 30}.get(str(job.get("quality") or "standard"), 20),
        "guidance": float(extra.get("guidance", 7.0))
    }
    if image_url:
        body["media"] = [{"type": "image", "url": image_url}]
    headers = {**bearer(rec), "Content-Type": "application/json"}
    submit = check(http("POST", base + "/v1/videos/generations",
                        headers=headers, json=body, timeout=90)).json()
    if str(submit.get("status") or "").upper() in ("FAILED", "FAIL", "ERROR"):
        raise ProviderError("ModelScope video submission failed: " + str(submit.get("errors") or submit)[:220])
    task_id = submit.get("task_id") or submit.get("id")
    if not task_id:
        raise ProviderError("ModelScope video API returned no task id: " + str(submit)[:220])

    def step():
        result = check(http("GET", f"{base}/v1/tasks/{task_id}",
                            headers={**bearer(rec), "X-ModelScope-Task-Type": "video_generation"},
                            timeout=45)).json()
        state = str(result.get("task_status") or result.get("status") or "").upper()
        if state in ("FAILED", "FAIL", "ERROR", "CANCELLED", "CANCELED"):
            raise ProviderError("ModelScope video task failed: " + str(result.get("errors") or result)[:220])
        if state in ("SUCCEED", "SUCCESS", "COMPLETED"):
            output = result.get("outputs") or {}
            url = output.get("url") if isinstance(output, dict) else None
            url = url or first_url(result, (".mp4", ".webm", ".mov"))
            if not url:
                raise ProviderError("ModelScope completed video task without an output URL")
            return True, _video_url(url)
        return False, None

    url = _poll(step, timeout=900, every=5)
    response = check(http("GET", url, timeout=180))
    data = response.content
    mime = (response.headers.get("Content-Type") or "").split(";")[0].lower()
    is_mp4 = len(data) >= 12 and data[4:8] == b"ftyp"
    is_webm = data.startswith(bytes.fromhex("1A45DFA3"))
    if not data or len(data) > 80 * 1024 * 1024:
        raise ProviderError("ModelScope video is empty or exceeds the 80 MB limit")
    if not mime.startswith("video/") and not (is_mp4 or is_webm):
        raise ProviderError("ModelScope returned a non-video file")
    tid = tmp_put(data, mime if mime.startswith("video/") else ("video/mp4" if is_mp4 else "video/webm"))
    return f"{job['public_base']}/media/tmp/{tid}"


def replicate_video(rec, prompt, image, job):
    extra = rec.get("extra") or {}
    model = extra.get("i2v_model") if image else rec["model"]
    if not model:
        raise Unsupported("no image->video model set")
    inp = {"prompt": prompt}
    if image:
        inp["image"] = image
    j = check(http("POST", f"{resolve_base(rec)}/models/{model}/predictions", headers=bearer(rec),
                   json={"input": inp})).json()
    return apis.replicate_wait(j, rec, timeout=MAX_WAIT)


ADAPTERS = {"kaggle_worker_video": kaggle_worker_video, "hf_ltx_video": hf_ltx_video, "hf_space_video": hf_space_video, "modelscope_video": modelscope_video, "zai_video": zai_video, "agnes_video": agnes_video,
            "fal_video": fal_video, "replicate_video": replicate_video,
            "pollinations_video": pollinations_video}


# ------------------------------------------------------------------ jobs ----
def _ordered_candidates(records, duration):
    """Prefer providers that can honour long requested clips; retain normal fallback order otherwise."""
    if int(duration or 5) > 8:
        def max_length(rec):
            extra = rec.get("extra") or {}
            return int(extra.get("max_duration") or (8 if rec.get("adapter") == "modelscope_video" else 0))
        return sorted(records, key=max_length, reverse=True)
    return records


def _run(jid, prompt, image, public_base):
    job = JOBS[jid]
    job["public_base"] = public_base.rstrip("/")
    job["status"] = "running"
    cands = _ordered_candidates(apis.rank_candidates([r for r in active("video") if not image or r["adapter"] in I2V_ADAPTERS]), job.get("duration", 5))
    allow_paid = bool(job.get("allow_paid")) or os.environ.get("ALLOW_PAID_VIDEO", "").strip().lower() in ("1", "true", "yes")
    if not allow_paid:
        cands = [r for r in cands if r.get("id") in
                 {"kaggle-wan-worker", "colab-wan-worker", "hf-ltx-video-distilled", "hf-zerogpu-t2v", "hf-latte-zerogpu", "zai-video"}]
    if not cands:
        job.update(status="failed", error="No video provider is ready"
                   + (" for image->video (needs Z.AI, fal.ai or Replicate)" if image else "")
                   + ". Add a key in Admin -> API Manager.")
        return
    errors = []
    for rec in cands:
        job["provider"] = rec["name"]
        try:
            img = image
            if image and rec["adapter"] in I2V_ADAPTERS and rec["adapter"] != "hf_ltx_video":
                # Z.AI, fal and Replicate all need a fetchable reference-image URL.
                # The browser sends a data URI, which these remote APIs cannot fetch.
                mime, data = split_data_uri(image)
                img = f"{public_base}/media/tmp/{tmp_put(data, mime)}"
            url = _video_url(ADAPTERS[rec["adapter"]](rec, prompt, img, job))
            note(rec, True)
            job.update(status="done", url=url, provider=rec["name"], model=rec["model"])
            return
        except Exception as e:
            note(rec, False, e)
            errors.append(f"{rec['name']}: {str(e)[:240]}")
            job["tried"].append(rec["name"])
            time.sleep(FALLBACK_DELAY)
    # Keep provider internals in server logs; the public job status stays actionable
    # and does not expose raw URLs, endpoint paths, or upstream response payloads.
    import logging
    logging.getLogger(__name__).warning("All video providers failed: %s", " | ".join(errors))
    job.update(status="failed", error=("Video generation could not complete with the available providers. "
               "Check Admin → API Manager to confirm a Video provider is enabled, has a valid key, "
               "and supports the selected text-to-video or image-to-video mode."))


def start(prompt, image, public_base, duration=5, exclude=(), allow_paid=False, quality="standard"):
    duration = max(3, min(int(duration or 5), 45))
    if os.environ.get("VERCEL"):
        return video_serverless.start(prompt, image, public_base, duration, exclude, allow_paid, quality)
    now = time.time()
    for k in [k for k, v in JOBS.items() if now - v["created"] > 7200]:
        JOBS.pop(k, None)
    jid = uuid.uuid4().hex[:12]
    JOBS[jid] = {"id": jid, "status": "queued", "created": now, "provider": "", "tried": [],
                 "url": None, "error": None, "duration": duration, "allow_paid": bool(allow_paid), "quality": str(quality)}
    threading.Thread(target=_run, args=(jid, prompt, image, public_base), daemon=True).start()
    return jid


def status(jid):
    if "." in jid:
        return video_serverless.status(jid)
    j = JOBS.get(jid)
    if not j:
        return None
    return {k: j[k] for k in ("id", "status", "provider", "tried", "url", "error")} | {
        "elapsed": int(time.time() - j["created"])}
