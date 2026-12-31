"""Video jobs for serverless hosting.

Tickets are stateless and signed; provider polling is bounded and tolerant of
transient upstream errors. Existing non-serverless adapters remain unchanged.
"""
import base64
import hashlib
import hmac
import json
import os
import time
import uuid
import requests
from urllib.parse import quote, urlparse

import apis
import auth
import store
from apis import http, check, bearer, resolve_base, key_of, note, active, first_url, ProviderError, AllFailed

MAX_AGE = 3600
FAILED = ("FAIL", "FAILED", "ERROR", "CANCELED", "CANCELLED")
PENDING = ("", "PENDING", "QUEUED", "IN_QUEUE", "PROCESSING", "IN_PROGRESS", "RUNNING")
MAX_SUBMIT_SECONDS = 38
POLL_TIMEOUT = 12


def _ticket_secret():
    # Prefer a dedicated stable secret. Existing configured auth secrets remain
    # compatible, but do not silently sign public tickets with a predictable default.
    secret = os.environ.get("VIDEO_JOB_SECRET") or os.environ.get("SECRET_KEY")
    if secret:
        return secret.encode()
    if auth.configured():
        return auth._secret()
    raise ProviderError("Video jobs need VIDEO_JOB_SECRET (or SECRET_KEY) configured on the backend.")


def _sign(body):
    return hmac.new(_ticket_secret(), ("video." + body).encode(), hashlib.sha256).hexdigest()[:32]


def _pack(data):
    body = base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")
    return body + "." + _sign(body)


def _unpack(ticket):
    try:
        body, sig = ticket.split(".")
        if not hmac.compare_digest(sig, _sign(body)):
            return None
        data = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
        age = time.time() - int(data["t"])
        return data if 0 <= age < MAX_AGE else None
    except Exception:
        return None


def _json_response(method, url, **kwargs):
    kwargs.setdefault("timeout", POLL_TIMEOUT)
    kwargs.setdefault("allow_redirects", False)
    response = http(method, url, **kwargs)
    if 300 <= response.status_code < 400:
        raise ProviderError("Video provider redirected a polling request; retry the job.")
    return check(response).json()


def _safe_poll_url(url, expected_host):
    parsed = urlparse(str(url or ""))
    if parsed.scheme != "https" or parsed.hostname != expected_host or parsed.username or parsed.password:
        raise ProviderError("Video provider returned an unsupported polling URL.")
    return url


def _image_url(image, public_base):
    if not image or not str(image).startswith("data:"):
        return image
    if not store.cloud_configured():
        raise ProviderError("Image-to-video on Vercel needs Wonder Cloud storage enabled so the reference image can be shared with the video provider.")
    mime, data = apis.split_data_uri(image)
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}.get(mime)
    if not ext or not data or len(data) > 12 * 1024 * 1024:
        raise ProviderError("Choose a valid JPG, PNG or WebP reference image under 12 MB.")
    owner = str(uuid.uuid4())
    filename = str(uuid.uuid4()) + "." + ext
    key = "gallery/" + owner + "/" + filename
    response = store.cloud_request("PUT", "/v1/storage/" + key, data=data, content_type=mime, timeout=20)
    if response is None or not response.ok:
        raise ProviderError("Could not upload the reference image to Wonder Cloud storage.")
    return public_base.rstrip("/") + "/api/cloud/gallery/" + owner + "/" + filename


def _gradio_upload(base, image, headers, timeout):
    """Put a data-URI reference image on a Gradio Space and return its FileData."""
    if not str(image).startswith("data:"):
        return {"path": image, "meta": {"_type": "gradio.FileData"}}
    mime, data = apis.split_data_uri(image)
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}.get(mime)
    if not ext or not data or len(data) > 12 * 1024 * 1024:
        raise ProviderError("Choose a valid JPG, PNG or WebP reference image under 12 MB.")
    auth_only = {k: v for k, v in headers.items() if k == "Authorization"}
    response = http("POST", base + "/gradio_api/upload", headers=auth_only, timeout=timeout,
                    files={"files": ("reference." + ext, data, mime)}, allow_redirects=False)
    paths = check(response).json()
    if not isinstance(paths, list) or not paths:
        raise ProviderError("LTX ZeroGPU did not accept the reference image.")
    return {"path": str(paths[0]), "meta": {"_type": "gradio.FileData"}}


def _submit(rec, prompt, image, deadline, duration=5, quality="standard"):
    """Start a provider task and return only the provider's task identifier/URLs."""
    kind, base, extra = rec["adapter"], resolve_base(rec), rec.get("extra") or {}
    timeout = max(3, min(12, deadline - time.monotonic()))
    if timeout <= 3:
        raise ProviderError("Video provider start time budget exhausted.")
    if kind == "kaggle_worker_video":
        if image:
            raise ProviderError("Kaggle Wan worker currently supports text-to-video; use a text prompt without a reference image.")
        duration_s = max(3, min(int(duration or 4), int(extra.get("max_duration") or 5)))
        body = {"prompt": prompt, "duration": duration_s,
                "width": 832, "height": 480}
        j = _json_response("POST", base.rstrip("/") + "/v1/generate",
                           headers=bearer(rec), json=body, timeout=timeout)
        job_id = j.get("id")
        if not job_id:
            raise ProviderError("Kaggle worker did not return a generation job ID.")
        return {"id": str(job_id)}
    if kind == "hf_ltx_video":
        headers = {"Content-Type": "application/json"}
        token = os.environ.get("HF_TOKEN", "").strip()
        if token:
            headers["Authorization"] = "Bearer " + token
        frame = _gradio_upload(base, image, headers, timeout) if image else None
        duration_s = max(0.3, min(float(duration or 2), float(extra.get("max_duration") or 8)))
        quality_steps = {"draft": 6, "standard": 9, "high": 12}.get(str(quality), 9)
        data = [prompt, str(extra.get("negative_prompt") or ""), frame, None,
                int(extra.get("height") or 512), int(extra.get("width") or 704),
                "image-to-video" if frame else "text-to-video", duration_s, quality_steps, 42, True, 1.0, False]
        api_name = "image_to_video" if frame else str(extra.get("api_name") or "text_to_video")
        response = http("POST", base + "/gradio_api/call/" + api_name,
                        headers=headers, json={"data": data}, timeout=timeout, allow_redirects=False)
        j = check(response).json()
        event_id = j.get("event_id")
        if event_id:
            return {"e": str(event_id), "a": api_name} if frame else {"e": str(event_id)}
        raise ProviderError("LTX ZeroGPU did not return a queue event ID: " + str(j)[:180])
    if kind == "hf_space_video":
        if image:
            raise ProviderError("This free ZeroGPU model currently supports text-to-video only.")
        headers = {"Content-Type": "application/json"}
        token = os.environ.get("HF_TOKEN", "").strip()
        if token:
            headers["Authorization"] = "Bearer " + token
        if extra.get("data_mode") == "latte":
            data = [prompt, "DDIM", 7.5, 100, 512, 512, 16, 20]
        else:
            frames = int(extra.get("frames") or 32)
            steps = int(extra.get("steps") or 8)
            data = [prompt, 7.5, 0.5, steps, frames, 0, True, "bf16"]
        body = {"data": data}
        api_name = str(extra.get("api_name") or "predict")
        response = http("POST", base + "/gradio_api/call/" + api_name,
                        headers=headers, json=body, timeout=timeout, allow_redirects=False)
        j = check(response).json()
        event_id = j.get("event_id")
        if event_id:
            return {"e": str(event_id)}
        raise ProviderError("Hugging Face ZeroGPU did not return a queue event ID: " + str(j)[:180])
    if kind == "zai_video":
        body = {"model": rec["model"], "prompt": prompt}
        if image:
            body["image_url"] = image
        j = _json_response("POST", base + "/videos/generations", headers=bearer(rec), json=body, timeout=timeout)
        task_id = j.get("id") or j.get("request_id") or j.get("task_id")
        if task_id:
            return {"id": str(task_id)}
    elif kind == "fal_video":
        model = extra.get("i2v_model") if image else rec["model"]
        if not model:
            raise ProviderError("No fal image-to-video model is configured.")
        body = {"prompt": prompt}
        if image:
            body[extra.get("image_field") or "image_url"] = image
        duration_field = extra.get("duration_field")
        if duration_field:
            body[duration_field] = max(3, min(int(duration or 5), int(extra.get("max_duration") or 45)))
        # Forward only known model input controls. Provider-specific defaults stay
        # in the registry so unsupported fields are never sent accidentally.
        for field in ("resolution", "aspect_ratio", "audio", "generate_audio",
                      "prompt_expansion_mode", "enable_safety_checker"):
            if field in extra:
                body[field] = extra[field]
        if rec.get("id") == "fal-h3-max-video":
            body["resolution"] = {"draft": "480P", "standard": "768P", "high": "1080P"}.get(str(quality), "768P")
        j = _json_response("POST", f"{base}/{model}", headers={"Authorization": "Key " + key_of(rec)},
                           json=body, timeout=timeout)
        status_url = _safe_poll_url(j.get("status_url"), "queue.fal.run")
        response_url = _safe_poll_url(j.get("response_url"), "queue.fal.run")
        return {"s": status_url, "r": response_url}
    elif kind == "replicate_video":
        model = extra.get("i2v_model") if image else rec["model"]
        if not model:
            raise ProviderError("No Replicate image-to-video model is configured.")
        inp = {"prompt": prompt}
        if image:
            inp["image"] = image
        j = _json_response("POST", f"{base}/models/{model}/predictions", headers=bearer(rec),
                           json={"input": inp}, timeout=timeout)
        get_url = _safe_poll_url((j.get("urls") or {}).get("get"), "api.replicate.com")
        return {"g": get_url}
    elif kind == "agnes_video":
        body = {"model": rec["model"], "prompt": prompt}
        if image:
            body["image_url"] = image
        j = _json_response("POST", base + "/videos", headers=bearer(rec),
                           json=body, timeout=timeout)
        vid = j.get("video_id") or j.get("id") or (j.get("data") or {}).get("video_id")
        if vid:
            return {"id": str(vid)}
    elif kind == "modelscope_video":
        model = extra.get("i2v_model") if image else rec["model"]
        if not model:
            raise ProviderError("No ModelScope image-to-video model is configured.")
        body = {"model": model, "prompt": prompt, "size": str(extra.get("size") or "768x1280"),
                "duration": max(2, min(int(duration or extra.get("duration", 3)), 8)),
                "steps": {"draft": 12, "standard": 20, "high": 30}.get(str(quality), 20),
                "guidance": float(extra.get("guidance", 7.0))}
        if image:
            body["media"] = [{"type": "image", "url": image}]
        j = _json_response("POST", base + "/v1/videos/generations",
                           headers={**bearer(rec), "Content-Type": "application/json"},
                           json=body, timeout=timeout)
        task_id = j.get("task_id") or j.get("id")
        if task_id:
            return {"id": str(task_id)}
    raise ProviderError("This provider did not accept the requested video mode.")


def _ordered_candidates(records, duration):
    """Try duration-capable engines first when a long clip is requested."""
    if int(duration or 5) > 8:
        def max_length(rec):
            extra = rec.get("extra") or {}
            return int(extra.get("max_duration") or (8 if rec.get("adapter") == "modelscope_video" else 0))
        return sorted(records, key=max_length, reverse=True)
    return records


def start(prompt, image, public_base="", duration=5, exclude=(), allow_paid=False, quality="standard"):
    duration = max(3, min(int(duration or 5), 45))
    errors = []
    candidates = active("video")
    # Pollinations is a synchronous download API and cannot be held open safely
    # inside a short serverless request. Its normal adapter remains available elsewhere.
    candidates = [r for r in candidates if r.get("adapter") in
                  {"kaggle_worker_video", "hf_ltx_video", "hf_space_video", "zai_video", "fal_video", "replicate_video", "agnes_video", "modelscope_video"}]
    candidates = [r for r in candidates if r.get("id") not in exclude]
    # Paid providers stay off unless the user explicitly opts in for this job
    # or the owner deliberately enables a backend-wide default.
    allow_paid = bool(allow_paid) or os.environ.get("ALLOW_PAID_VIDEO", "").strip().lower() in ("1", "true", "yes")
    if not allow_paid:
        candidates = [r for r in candidates if r.get("id") in
                      {"kaggle-wan-worker", "colab-wan-worker", "hf-ltx-video-distilled", "hf-zerogpu-t2v", "hf-latte-zerogpu", "zai-video"}]
    candidates = _ordered_candidates(candidates, duration)
    # Try free Hugging Face ZeroGPU first, then configured Z.AI and fal routes.
    priority = {"kaggle-wan-worker": 0, "colab-wan-worker": 1, "hf-ltx-video-distilled": 2, "hf-zerogpu-t2v": 2, "hf-latte-zerogpu": 3, "zai-video": 4, "fal-h3-max-video": 5}
    candidates = sorted(enumerate(candidates),
                        key=lambda pair: (priority.get(pair[1].get("id"), 10), pair[0]))
    candidates = [rec for _, rec in candidates]
    if not candidates:
        raise AllFailed(["No serverless-compatible video provider is enabled."])
    hosted = None
    deadline = time.monotonic() + MAX_SUBMIT_SECONDS
    for rec in candidates:
        if time.monotonic() >= deadline:
            break
        try:
            reference = image
            # LTX takes the upload directly; other providers need a public URL.
            if image and rec.get("adapter") != "hf_ltx_video":
                hosted = hosted or _image_url(image, public_base)
                reference = hosted
            task = _submit(rec, prompt, reference, deadline, duration, quality)
            return _pack({"p": rec["id"], "task": task, "t": int(time.time())})
        except Exception as e:
            note(rec, False, e)
            errors.append(f"{rec['name']}: {str(e)[:140]}")
    raise AllFailed(errors or ["Video provider start time limit reached."])


def _result_url(value):
    if isinstance(value, str):
        return value if value.startswith("https://") else None
    if isinstance(value, list):
        for item in value:
            found = _result_url(item)
            if found:
                return found
    if isinstance(value, dict):
        return first_url(value, (".mp4", ".webm", ".mov"))
    return None


def _check(rec, task):
    """Return (state, url). state is running, done or failed."""
    kind = rec["adapter"]
    if kind == "kaggle_worker_video":
        base = resolve_base(rec).rstrip("/")
        j = _json_response("GET", base + "/v1/jobs/" + quote(task["id"], safe=""),
                           headers=bearer(rec), timeout=POLL_TIMEOUT)
        state = str(j.get("status") or "").lower()
        if state in ("failed", "error"):
            raise ProviderError("Kaggle GPU worker failed: " + str(j.get("error") or "unknown worker error")[:180])
        if state == "completed":
            media_url = str(j.get("output_url") or "")
            parsed, expected = urlparse(media_url), urlparse(base)
            if parsed.scheme != "https" or parsed.hostname != expected.hostname or not parsed.path.startswith("/v1/media/"):
                raise ProviderError("Kaggle worker returned an invalid MP4 URL.")
            return "done", media_url
        return "running", None
    if kind in ("hf_space_video", "hf_ltx_video"):
        base = resolve_base(rec).rstrip("/")
        headers = {"Accept": "text/event-stream"}
        token = os.environ.get("HF_TOKEN", "").strip()
        if token:
            headers["Authorization"] = "Bearer " + token
        api_name = str((rec.get("extra") or {}).get("api_name") or "predict")
        if task.get("a"):
            api_name = task["a"]
        response = requests.get(base + "/gradio_api/call/" + api_name + "/" + quote(task["e"], safe=""),
                                headers=headers, timeout=(4, POLL_TIMEOUT), stream=True,
                                allow_redirects=False)
        try:
            if response.status_code >= 400:
                raise ProviderError("Hugging Face ZeroGPU queue returned HTTP " + str(response.status_code) + ": " + response.text[:180])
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
                            payload = json.loads(payload_text)
                        except Exception:
                            payload = payload_text
                        values = payload.get("data") if isinstance(payload, dict) else payload
                        first = values[0] if isinstance(values, list) and values else values
                        file_url = None
                        if isinstance(first, dict):
                            file_url = first.get("url") or first_url(first, (".mp4", ".webm", ".mov"))
                            path = first.get("path")
                        else:
                            path = first if isinstance(first, str) else None
                            file_url = path if path and path.startswith("https://") else None
                        if not file_url and path:
                            if str(path).startswith("/gradio_api/file="):
                                file_url = base + str(path)
                            else:
                                file_url = base + "/gradio_api/file=" + quote(str(path), safe="/")
                        if not file_url:
                            raise ProviderError("Hugging Face ZeroGPU finished without a downloadable video file.")
                        parsed = urlparse(file_url)
                        expected = urlparse(base).hostname
                        if parsed.scheme != "https" or not parsed.hostname or not (parsed.hostname == expected or parsed.hostname.endswith(".hf.space")):
                            raise ProviderError("Hugging Face ZeroGPU returned an unexpected media host.")
                        return "done", file_url
            return "running", None
        except (requests.exceptions.ReadTimeout, requests.exceptions.ConnectionError):
            return "running", None
        finally:
            response.close()
    if kind == "zai_video":
        r = _json_response("GET", f"{resolve_base(rec)}/async-result/{task['id']}",
                           headers=bearer(rec), timeout=POLL_TIMEOUT)
        state = str(r.get("task_status") or r.get("status") or "").upper()
        if state in ("SUCCESS", "SUCCEED", "COMPLETED"):
            return "done", _result_url(r.get("video_result") or r.get("output") or r.get("data"))
    elif kind == "fal_video":
        h = {"Authorization": "Key " + key_of(rec)}
        s = _json_response("GET", task["s"], headers=h, timeout=POLL_TIMEOUT)
        state = str(s.get("status") or "").upper()
        if state == "COMPLETED":
            res = _json_response("GET", task["r"], headers=h, timeout=POLL_TIMEOUT)
            return "done", _result_url(res.get("video") or res)
    elif kind == "replicate_video":
        r = _json_response("GET", task["g"], headers=bearer(rec), timeout=POLL_TIMEOUT)
        state = str(r.get("status") or "").upper()
        if state == "SUCCEEDED":
            return "done", _result_url(r.get("output"))
    elif kind == "modelscope_video":
        base = resolve_base(rec)
        r = _json_response("GET", f"{base}/v1/tasks/{task['id']}",
                           headers={**bearer(rec), "X-ModelScope-Task-Type": "video_generation"},
                           timeout=POLL_TIMEOUT)
        state = str(r.get("task_status") or r.get("status") or "").upper()
        if state in ("SUCCEED", "SUCCESS", "COMPLETED"):
            output = r.get("outputs") or {}
            return "done", _result_url(output.get("url") if isinstance(output, dict) else output) or _result_url(r)
    else:  # Agnes
        poll = (rec.get("extra") or {}).get("poll_url")
        host = urlparse(poll or "").hostname
        expected_host = urlparse(resolve_base(rec)).hostname
        if not host or host != expected_host or urlparse(poll).scheme != "https":
            raise ProviderError("Agnes polling endpoint must use the configured Agnes API host.")
        r = _json_response("GET", poll, headers=bearer(rec), params={"video_id": task["id"]},
                           timeout=POLL_TIMEOUT)
        url = _result_url(r)
        if url:
            return "done", url
        nested = r.get("video") if isinstance(r.get("video"), dict) else {}
        state = str(r.get("status") or r.get("state") or nested.get("status") or "").upper()
    return ("failed" if state in FAILED else "running"), None


def status(ticket):
    data = _unpack(ticket)
    rec = data and next((r for r in apis.registry() if r["id"] == data["p"]), None)
    if not rec:
        return None
    out = {"id": ticket, "status": "running", "provider": rec["name"], "provider_id": rec["id"], "tried": [],
           "url": None, "error": None, "elapsed": int(time.time() - data["t"])}
    try:
        state, url = _check(rec, data["task"])
    except Exception as e:
        message = str(e)[:200]
        terminal = ("HTTP 400" in message or "HTTP 401" in message or "HTTP 403" in message
                    or "HTTP 404" in message or "HTTP 410" in message or "HTTP 429" in message
                    or "HTTP 500" in message or "HTTP 502" in message or "HTTP 503" in message
                    or "HTTP 504" in message
                    or "generation failed" in message.lower()
                    or "worker failed" in message.lower()
                    or "did not return" in message.lower()
                    or "without a downloadable" in message.lower())
        if terminal:
            note(rec, False, message)
            out.update(status="failed", error=message)
            return out
        # Temporary queue/network errors remain pending and are retried by the client.
        out["retry_after"] = 5
        out["last_check_error"] = message
        return out
    if state == "done" and str(url or "").startswith("https://"):
        note(rec, True)
        out.update(status="done", url=url)
    elif state in ("done", "failed"):
        out.update(status="failed", error="The video provider could not finish this job. Try another enabled provider.")
    return out
