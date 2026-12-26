"""Image router: text->image and image->image with fallback."""
import time
import base64
from urllib.parse import quote

import apis
from apis import (http, check, bearer, resolve_base, key_of, note, active, first_url, first_b64,
                  strip_prefix, ProviderError, Unsupported, AllFailed, I2I_ADAPTERS, FALLBACK_DELAY)

SIZES = {"1:1": (1024, 1024), "16:9": (1344, 768), "9:16": (768, 1344), "4:3": (1152, 864), "3:4": (864, 1152)}
FAL_SIZES = {"1:1": "square_hd", "16:9": "landscape_16_9", "9:16": "portrait_16_9",
             "4:3": "landscape_4_3", "3:4": "portrait_4_3"}


def _wh(aspect):
    return SIZES.get(aspect, SIZES["1:1"])


def _image_payload(data, mime=""):
    """Reject HTML/error pages and malformed provider payloads masquerading as images."""
    if not data or len(data) > 20 * 1024 * 1024:
        raise ProviderError("image is empty or exceeds the 20 MB limit")
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        detected = "image/png"
    elif data.startswith(b"\xff\xd8\xff"):
        detected = "image/jpeg"
    elif data.startswith((b"GIF87a", b"GIF89a")):
        detected = "image/gif"
    elif len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        detected = "image/webp"
    else:
        raise ProviderError("provider response is not a recognised PNG, JPEG, GIF or WebP image")
    return {"b64": base64.b64encode(data).decode(), "mime": detected}


def _validate_result(result):
    try:
        data = base64.b64decode(result.get("b64") or "", validate=True)
    except Exception as exc:
        raise ProviderError("provider returned invalid base64 image data") from exc
    return _image_payload(data, result.get("mime", ""))


def _download(url):
    r = check(http("GET", url, timeout=60))
    return _image_payload(r.content, r.headers.get("Content-Type", ""))


def _from_json(j):
    b = first_b64(j)
    if b:
        try:
            return _validate_result({"b64": b, "mime": "image/png"})
        except ProviderError:
            raise
    u = first_url(j, (".png", ".jpg", ".jpeg", ".webp"))
    if u:
        return _download(u)
    raise ProviderError("no image in response: " + str(j)[:200])


# ------------------------------------------------------------- adapters ----
def cf_image(rec, prompt, aspect, image=None):
    base = resolve_base(rec)
    model = rec["model"]
    if model == "@cf/black-forest-labs/flux-2-klein-4b":
        # FLUX.2 Klein uses multipart/form-data, including for text-only requests.
        w, h = _wh(aspect)
        fields = {"prompt": (None, prompt), "width": (None, str(w)), "height": (None, str(h))}
        if image:
            mime, data = apis.split_data_uri(image)
            suffix = "jpg" if mime == "image/jpeg" else "png"
            fields["input_image_0"] = ("reference." + suffix, data, mime)
        r = check(http("POST", f"{base}/ai/run/{model}", headers=bearer(rec),
                       files=fields, timeout=180))
        mime = (r.headers.get("Content-Type") or "").split(";")[0].lower()
        if mime.startswith("image/"):
            return _image_payload(r.content, mime)
        return _from_json(r.json())
    if image:
        model = (rec.get("extra") or {}).get("i2i_model") or "@cf/runwayml/stable-diffusion-v1-5-img2img"
        r = check(http("POST", f"{base}/ai/run/{model}", headers=bearer(rec), timeout=120,
                       json={"prompt": prompt, "image_b64": strip_prefix(image), "strength": 0.7, "num_steps": 20}))
        return _image_payload(r.content, r.headers.get("Content-Type", "image/png"))
    r = check(http("POST", f"{base}/ai/run/{model}", headers=bearer(rec), timeout=90,
                   json={"prompt": prompt, "steps": 6}))
    j = r.json()
    b = (j.get("result") or {}).get("image")
    if not b:
        raise ProviderError("Cloudflare returned no image: " + str(j)[:200])
    return {"b64": b, "mime": "image/jpeg"}


def modelscope_image(rec, prompt, aspect, image=None):
    """Hosted Z-Image-Turbo text-to-image using ModelScope's async inference API."""
    if image:
        raise Unsupported("ModelScope Z-Image-Turbo provider is configured for text-to-image only")
    base = resolve_base(rec)
    headers = {**bearer(rec), "Content-Type": "application/json",
               "X-ModelScope-Async-Mode": "true"}
    body = {"model": rec["model"], "prompt": prompt}
    body.update(rec.get("extra") or {})
    submit = check(http("POST", base + "/v1/images/generations", headers=headers,
                        json=body, timeout=90)).json()
    direct = (submit.get("images") or [])
    if direct and isinstance(direct[0], dict) and direct[0].get("url"):
        return _download(direct[0]["url"])
    task_id = submit.get("task_id") or submit.get("id")
    if not task_id:
        raise ProviderError("ModelScope image API returned no task id: " + str(submit)[:220])
    deadline = time.time() + 420
    while time.time() < deadline:
        result = check(http("GET", f"{base}/v1/tasks/{task_id}",
                            headers={**bearer(rec), "X-ModelScope-Task-Type": "image_generation"},
                            timeout=45)).json()
        state = str(result.get("task_status") or result.get("status") or "").upper()
        if state in ("SUCCEED", "SUCCESS", "COMPLETED"):
            urls = result.get("output_images") or []
            url = urls[0] if urls else first_url(result, (".png", ".jpg", ".jpeg", ".webp"))
            if not url:
                raise ProviderError("ModelScope completed image task without an image URL")
            return _download(url)
        if state in ("FAILED", "FAIL", "ERROR", "CANCELLED", "CANCELED"):
            raise ProviderError("ModelScope image task failed: " + str(result.get("errors") or result)[:220])
        time.sleep(4)
    raise ProviderError("ModelScope image generation timed out")


def openai_image(rec, prompt, aspect, image=None):
    if image:
        raise Unsupported("image->image not supported here")
    w, h = _wh(aspect)
    body = {"model": rec["model"], "prompt": prompt, "size": f"{w}x{h}", "n": 1}
    body.update(rec.get("extra") or {})
    r = check(http("POST", resolve_base(rec) + "/images/generations", headers=bearer(rec), json=body, timeout=120))
    return _from_json(r.json())


def fal_image(rec, prompt, aspect, image=None, public_base=None):
    h = {"Authorization": "Key " + key_of(rec)}
    if image:
        model = (rec.get("extra") or {}).get("i2i_model") or "fal-ai/flux/dev/image-to-image"
        # fal expects a fetchable image URL, not the browser's base64 data URI.
        mime, data = apis.split_data_uri(image)
        if not public_base:
            raise ProviderError("Image editing needs a public backend URL for the reference image.")
        image_url = f"{public_base.rstrip('/')}/media/tmp/{apis.tmp_put(data, mime)}"
        body = {"prompt": prompt, "image_url": image_url, "strength": 0.85, "num_images": 1}
    else:
        model = rec["model"]
        body = {"prompt": prompt, "image_size": FAL_SIZES.get(aspect, "square_hd"), "num_images": 1}
    r = check(http("POST", f"{resolve_base(rec)}/{model}", headers=h, json=body, timeout=120))
    j = r.json()
    imgs = j.get("images") or []
    if not imgs:
        raise ProviderError("fal returned no image: " + str(j)[:200])
    return _download(imgs[0]["url"])


def fal_queue_image(rec, prompt, aspect, image=None, public_base=None):
    """Queue-based fal image generation/editing with provider-owned schema mapping."""
    extra = rec.get("extra") or {}
    model = extra.get("i2i_model") if image else rec["model"]
    if not model:
        raise Unsupported("no fal image-edit model is configured")
    headers = {"Authorization": "Key " + key_of(rec)}
    body = {"prompt": prompt, "num_images": int(extra.get("num_images", 1))}
    if image:
        mime, data = apis.split_data_uri(image)
        if not public_base:
            raise ProviderError("Image editing needs a public backend URL for the reference image.")
        image_url = f"{public_base.rstrip('/')}/media/tmp/{apis.tmp_put(data, mime)}"
        field = extra.get("image_field") or "image_url"
        body[field] = [image_url] if extra.get("image_field_list") else image_url
    elif extra.get("aspect_field"):
        body[extra["aspect_field"]] = aspect
    for field in ("resolution", "output_format", "thinking_level", "enable_web_search", "enable_image_search"):
        if extra.get(field) is not None:
            body[field] = extra[field]
    base = resolve_base(rec).rstrip("/")
    submit = check(http("POST", f"{base}/{model}", headers=headers, json=body, timeout=90)).json()
    status_url, result_url = submit.get("status_url"), submit.get("response_url")
    def safe_queue_url(value):
        from urllib.parse import urlparse
        parsed = urlparse(str(value or ""))
        if parsed.scheme != "https" or parsed.hostname != "queue.fal.run":
            raise ProviderError("fal returned an unsafe queue URL")
        return str(value)
    if not status_url or not result_url:
        raise ProviderError("fal queue did not return status and result URLs")
    status_url, result_url = safe_queue_url(status_url), safe_queue_url(result_url)
    deadline = time.monotonic() + 240
    while time.monotonic() < deadline:
        state = check(http("GET", status_url, headers=headers, timeout=30)).json()
        phase = str(state.get("status") or "").upper()
        if phase in ("FAILED", "ERROR", "CANCELLED", "CANCELED"):
            raise ProviderError("fal image task failed: " + str(state)[:220])
        if phase == "COMPLETED":
            result = check(http("GET", result_url, headers=headers, timeout=45)).json()
            images = result.get("images") or []
            if not images or not images[0].get("url"):
                raise ProviderError("fal image task completed without an image")
            return _download(images[0]["url"])
        time.sleep(2)
    raise ProviderError("fal image generation timed out")


def replicate_image(rec, prompt, aspect, image=None):
    if image:
        raise Unsupported("image->image not supported here")
    h = bearer(rec)
    h["Prefer"] = "wait=60"
    r = check(http("POST", f"{resolve_base(rec)}/models/{rec['model']}/predictions", headers=h, timeout=90,
                   json={"input": {"prompt": prompt, "aspect_ratio": aspect, "output_format": "jpg"}}))
    return _download(apis.replicate_wait(r.json(), rec))


def pollinations_image(rec, prompt, aspect, image=None):
    if image:
        raise Unsupported("image->image not supported here")
    w, h = _wh(aspect)
    url = f"{resolve_base(rec)}/image/{quote(prompt[:900])}"
    r = check(http("GET", url, headers=bearer(rec),
                   params={"width": w, "height": h, "model": rec["model"]}, timeout=180))
    return _image_payload(r.content, r.headers.get("Content-Type", ""))


ADAPTERS = {"cf_image": cf_image, "modelscope_image": modelscope_image, "openai_image": openai_image, "fal_image": fal_image, "fal_queue_image": fal_queue_image,
            "replicate_image": replicate_image, "pollinations_image": pollinations_image}


def route_image(prompt, aspect="1:1", image=None, public_base=None):
    cands = apis.rank_candidates([r for r in active("image") if not image or r["adapter"] in I2I_ADAPTERS])
    errors = []
    for rec in cands:
        try:
            if rec["adapter"] == "fal_image":
                res = fal_image(rec, prompt, aspect, image, public_base)
            else:
                res = ADAPTERS[rec["adapter"]](rec, prompt, aspect, image)
            res = _validate_result(res)
            note(rec, True)
            res.update(provider=rec["name"], model=rec["model"])
            return res
        except Exception as e:
            note(rec, False, e)
            errors.append(f"{rec['name']}: {str(e)[:140]}")
            time.sleep(FALLBACK_DELAY)
    if not cands:
        errors.append("no image provider is ready" + (" for image->image (needs fal.ai or Cloudflare)" if image else ""))
    raise AllFailed(errors)
