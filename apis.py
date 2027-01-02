"""API registry + shared helpers. Only FREE / open-source providers are listed.

Every provider is one record. The owner can add / edit / reorder / switch off records in
Admin -> API Manager. The router in chat.py / image.py / video.py walks the records of a
type in order and falls through to the next one when a call fails (1 second pause).
Keys are NEVER stored in the repo: they come from environment variables (key_env) or
from runtime/keys.json (keys pasted in Admin, lost on restart on free hosts).
"""
import os
import re
import time
import uuid
import base64
import threading

import requests

import store

UA = "barAngelWonder/2.0 (+https://wandabarangel-max.github.io/barangel-wonder/)"
FALLBACK_DELAY = 1.0  # seconds between providers


class ProviderError(Exception):
    pass


class Unsupported(ProviderError):
    pass


class AllFailed(Exception):
    def __init__(self, errors):
        super().__init__("; ".join(errors) or "no provider is ready (add a key in Admin -> API Manager)")
        self.errors = errors


ADAPTER_NAMES = {
    "chat": ["openai_chat"],
    "image": ["openai_image", "cf_image", "modelscope_image", "fal_image", "replicate_image", "pollinations_image"],
    "video": ["hf_ltx_video", "hf_space_video", "modelscope_video", "zai_video", "agnes_video", "fal_video", "replicate_video", "pollinations_video"],
    "stt": ["groq_stt", "cf_stt"],
}


def _a(id, name, type, adapter, base, model, key_env, **kw):
    d = dict(id=id, name=name, type=type, adapter=adapter, base_url=base, model=model,
             key_env=key_env, enabled=True, extra={}, note="", keyless=False, vision_model="")
    d.update(kw)
    return d


CF = "https://api.cloudflare.com/client/v4/accounts/{CF_ACCOUNT_ID}"

DEFAULT_APIS = [
    # ------------------------------------------------------------- CHAT ----
    _a("wonder-cloud-chat", "Wonder AI Cloud (Workers AI)", "chat", "openai_chat",
       "{WONDER_CLOUD_URL}/v1", "@cf/meta/llama-3.1-8b-instruct-fp8-fast", "WONDER_CLOUD_TOKEN",
       note="Independent Cloudflare LLM + daily free Workers AI allocation; needs cloud Worker setup"),
    _a("huggingface-chat", "Hugging Face Inference Providers", "chat", "openai_chat",
       "https://router.huggingface.co/v1", "deepseek-ai/DeepSeek-V4.1-Flash", "HF_TOKEN",
       note="Live model discovery and routed chat; free availability and credits vary"),
    _a("groq-chat", "Groq", "chat", "openai_chat", "https://api.groq.com/openai/v1",
       "openai/gpt-oss-120b", "GROQ_KEY", note="~1000 req/day free, very fast"),
    _a("zai-chat", "Z.AI GLM", "chat", "openai_chat", "https://api.z.ai/api/paas/v4",
       "glm-4.7-flash", "ZAI_KEY", vision_model="glm-4.6v-flash",
       extra={"thinking": {"type": "disabled"}}, note="GLM-4.7-Flash chat + GLM-4.6V-Flash vision, $0"),
    _a("unorouter-chat", "UnoRouter", "chat", "openai_chat", "https://api.unorouter.com/v1",
       "deepseek-v4-flash:free", "UNOROUTER_KEY", note="models ending in :free cost nothing"),
    _a("agnes-chat", "Agnes AI", "chat", "openai_chat", "https://apihub.agnes-ai.com/v1",
       "agnes-2.5-flash", "AGNES_KEY"),
    _a("cf-chat", "Cloudflare Workers AI", "chat", "openai_chat", CF + "/ai/v1",
       "@cf/meta/llama-3.3-70b-instruct-fp8-fast", "CF_KEY", note="also needs CF_ACCOUNT_ID"),
    _a("qwen-chat", "Qwen (Alibaba)", "chat", "openai_chat",
       "https://dashscope-intl.aliyuncs.com/compatible-mode/v1", "qwen-plus", "QWEN_KEY",
       vision_model="qwen-vl-plus"),
    _a("nvidia-chat", "NVIDIA NIM", "chat", "openai_chat", "https://integrate.api.nvidia.com/v1",
       "meta/llama-3.3-70b-instruct", "NVIDIA_KEY", note="backup, 40 req/min free"),
    _a("openrouter-chat", "OpenRouter (:free)", "chat", "openai_chat", "https://openrouter.ai/api/v1",
       "openrouter/free", "OPENROUTER_KEY", note="automatically selects an available free model; free-tier limits apply"),
    _a("cerebras-chat", "Cerebras", "chat", "openai_chat", "https://api.cerebras.ai/v1",
       "llama-3.3-70b", "CEREBRAS_KEY", note="backup"),
    _a("mistral-chat", "Mistral AI", "chat", "openai_chat", "https://api.mistral.ai/openai/v1",
       "mistral-small-latest", "MISTRAL_KEY", note="Optional paid API; Mistral Free mode does not include API usage"),
    _a("sambanova-chat", "SambaNova Cloud", "chat", "openai_chat", "https://api.sambanova.ai/v1",
       "Meta-Llama-3.3-70B-Instruct", "SAMBANOVA_KEY", note="Free-tier quota and model catalogue can change"),
    _a("cohere-chat", "Cohere Trial", "chat", "openai_chat", "https://api.cohere.ai/compatibility/v1",
       "command-a-plus-05-2026", "COHERE_KEY", note="Free trial key is rate-limited"),
    _a("pollinations-v2-chat", "Pollinations API", "chat", "openai_chat", "https://gen.pollinations.ai/v1",
       "openai/gpt-5.4-nano", "POLLINATIONS_KEY", note="Multimodal model gateway; check balance and model price"),
    _a("gemini-chat", "Google Gemini (optional)", "chat", "openai_chat",
       "https://generativelanguage.googleapis.com/v1beta/openai", "gemini-2.5-flash", "GEMINI_KEY",
       vision_model="gemini-2.5-flash", note="optional, last in line"),
    _a("pollinations-chat", "Pollinations (no key)", "chat", "openai_chat",
       "https://text.pollinations.ai/openai", "mistral", "", keyless=True,
       note="last resort, needs no key, may be rate-limited"),
    _a("ollama-chat", "Ollama (your own PC)", "chat", "openai_chat", "http://localhost:11434/v1",
       "qwen3:8b", "", keyless=True, enabled=False, note="only if the backend runs next to Ollama"),
    # ------------------------------------------------------------ IMAGE ----
    _a("cf-image-klein", "Cloudflare FLUX.2 Klein 4B", "image", "cf_image", CF,
       "@cf/black-forest-labs/flux-2-klein-4b", "CF_KEY",
       note="Fast text->image + reference-image editing; multipart REST input; Workers AI free allocation is limited"),
    _a("cf-image", "Cloudflare FLUX.1 Schnell", "image", "cf_image", CF, "@cf/black-forest-labs/flux-1-schnell",
       "CF_KEY", extra={"i2i_model": "@cf/runwayml/stable-diffusion-v1-5-img2img"},
       note="Fallback text->image + image->image; Workers AI free allocation is limited"),
    _a("modelscope-image", "ModelScope Z-Image-Turbo", "image", "modelscope_image",
       "https://api-inference.modelscope.ai", "Tongyi-MAI/Z-Image-Turbo", "MODELSCOPE_TOKEN",
       note="Open Apache-2.0 Z-Image-Turbo; hosted API currently lists 1 Magicube/call; free allowance/availability may vary"),
    _a("zai-image", "Z.AI CogView", "image", "openai_image", "https://api.z.ai/api/paas/v4",
       "cogview-3-flash", "ZAI_KEY", note="text->image, $0"),
    _a("unorouter-image", "UnoRouter FLUX", "image", "openai_image", "https://api.unorouter.com/v1",
       "flux-2-dev:free", "UNOROUTER_KEY"),
    _a("fal-image", "fal.ai FLUX", "image", "fal_image", "https://fal.run", "fal-ai/flux/schnell",
       "FAL_KEY", extra={"i2i_model": "fal-ai/flux/dev/image-to-image"},
       note="text->image + image->image (free trial credits)"),
    _a("fal-nano-banana-21", "fal.ai Google Nano Banana 2.1", "image", "fal_queue_image", "https://queue.fal.run",
       "google/nano-banana-2.1", "FAL_KEY",
       extra={"i2i_model": "fal-ai/gemini-3.1-flash-image-preview/edit", "aspect_field": "aspect_ratio",
              "image_field": "image_urls", "image_field_list": True, "resolution": "2K",
              "output_format": "png", "num_images": 1},
       note="Nano Banana 2.1 text-to-image; Gemini 3.1 Flash Image Preview reference-edit endpoint; up to 4K; paid; requires FAL_KEY"),
    _a("replicate-image", "Replicate FLUX", "image", "replicate_image", "https://api.replicate.com/v1",
       "black-forest-labs/flux-schnell", "REPLICATE_KEY"),
    _a("agnes-image", "Agnes Image", "image", "openai_image", "https://apihub.agnes-ai.com/v1",
       "agnes-image-2.1-flash", "AGNES_KEY"),
    _a("pollinations-image", "Pollinations Image", "image", "pollinations_image",
       "https://gen.pollinations.ai", "flux", "POLLINATIONS_KEY",
       note="Image generation through the current Gen API; requires a Pollinations API key and available balance/credits"),
    # ------------------------------------------------------------ VIDEO ----
    _a("colab-wan-worker", "Google Colab Wan 2.1 (your free GPU worker)", "video", "kaggle_worker_video",
       "{COLAB_WORKER_URL}", "Wan-AI/Wan2.1-T2V-1.3B-Diffusers", "COLAB_WORKER_TOKEN",
       extra={"max_duration": 5, "default_duration": 4},
       note="Your Google Colab GPU runtime running open Wan 2.1 T2V 1.3B; free GPU availability and runtime are dynamic; notebook must remain running"),
    _a("kaggle-wan-worker", "Kaggle Wan 2.1 (your free GPU worker)", "video", "kaggle_worker_video",
       "{KAGGLE_WORKER_URL}", "Wan-AI/Wan2.1-T2V-1.3B-Diffusers", "KAGGLE_WORKER_TOKEN",
       extra={"max_duration": 5, "default_duration": 4},
       note="Your authenticated Kaggle GPU notebook running open Wan 2.1 T2V 1.3B; uses your weekly Kaggle GPU quota; notebook must remain running"),
    _a("hf-ltx-video-distilled", "Hugging Face LTX Video Distilled (free ZeroGPU)", "video", "hf_ltx_video",
       "https://lightricks-ltx-video-distilled.hf.space", "LTX-Video-0.9.8-Distilled", "HF_TOKEN", keyless=True,
       extra={"api_name": "text_to_video", "max_duration": 8, "width": 704, "height": 512,
              "negative_prompt": "worst quality, inconsistent motion, blurry, jittery, distorted, watermark, text"},
       note="Live-tested open LTX Video distilled Space on free Hugging Face ZeroGPU; short text-to-video shots (image-to-video added, not yet live-tested); shared free daily GPU quota; optional HF_TOKEN improves public Space access"),
    _a("hf-zerogpu-t2v", "Hugging Face ZeroGPU T2V-Turbo", "video", "hf_space_video",
       "https://tiger-lab-t2v-turbo-v2.hf.space", "T2V-Turbo-v2", "HF_TOKEN", keyless=True,
       extra={"api_name": "predict", "frames": 32, "steps": 8, "max_duration": 4},
       note="Apache-2.0 T2V-Turbo-v2 on public Hugging Face ZeroGPU; 5 GPU minutes/day with HF_TOKEN or 2 unauthenticated minutes; shared queue and quota"),
    _a("hf-latte-zerogpu", "Hugging Face ZeroGPU Latte-1", "video", "hf_space_video",
       "https://maxin-cn-latte-1.hf.space", "Latte-1", "HF_TOKEN", keyless=True,
       extra={"api_name": "gen_video", "data_mode": "latte", "max_duration": 2},
       note="Apache-2.0 Latte-1 on a second public Hugging Face ZeroGPU Space; shares the same 5 GPU minutes/day account quota"),
    _a("modelscope-video", "ModelScope Wan 2.2", "video", "modelscope_video",
       "https://api-inference.modelscope.ai", "muse/Wan2.2-T2V-A14B-FP8", "MODELSCOPE_TOKEN",
       extra={"i2v_model": "muse/Wan2.2-I2V-A14B-FP8", "size": "768x1280",
              "duration": 3, "steps": 20, "guidance": 7.0},
       note="Open Apache-2.0 Wan 2.2 T2V + I2V hosted API; model card lists 17 Magicubes/call; free credits are not guaranteed"),
    _a("agnes-video", "Agnes Video", "video", "agnes_video", "https://apihub.agnes-ai.com/v1",
       "agnes-video-2.5-flash", "AGNES_KEY", extra={"poll_url": "https://apihub.agnes-ai.com/agnesapi"},
       note="text->video"),
    _a("zai-video", "Z.AI CogVideoX", "video", "zai_video", "https://api.z.ai/api/paas/v4",
       "cogvideox-flash", "ZAI_KEY", note="text->video + image->video, $0"),
    _a("bigmodel-cogvideox-flash", "BigModel CogVideoX Flash", "video", "zai_video",
       "https://open.bigmodel.cn/api/paas/v4", "cogvideox-flash", "BIGMODEL_KEY",
       note="Chinese CogVideoX Flash endpoint; free model access is reported, but account quota/eligibility must be confirmed; same async task adapter pending live-key validation"),
    _a("fal-video", "fal.ai LTX Video", "video", "fal_video", "https://queue.fal.run",
       "fal-ai/ltx-video", "FAL_KEY", extra={"i2v_model": "fal-ai/ltx-video/image-to-video"},
       note="text->video + image->video"),
    _a("fal-h3-max-video", "fal.ai MiniMax H3 Max", "video", "fal_video", "https://queue.fal.run",
       "minimax/h3-max/text-to-video", "FAL_KEY",
       extra={"i2v_model": "minimax/h3-max/image-to-video", "image_field": "image_url",
              "duration_field": "duration", "max_duration": 15, "resolution": "768P",
              "aspect_ratio": "16:9", "generate_audio": True, "prompt_expansion_mode": "balanced"},
       note="H3 Max text/image-to-video; 480P/768P/1080P, up to 15s; requires FAL_KEY and available fal credits"),
    _a("fal-kling-45", "fal.ai Kling 4.5", "video", "fal_video", "https://queue.fal.run",
       "kling/v4.5-preview/text-to-video", "FAL_KEY",
       extra={"i2v_model": "kling/v4.5-preview/image-to-video", "image_field": "start_image_url",
              "duration_field": "duration", "max_duration": 45},
       note="3–45 seconds; this adapter currently uses fal 1080p default ($0.246/s). 480p Draft ($0.066/s) is available but not yet exposed in Studio. Requires FAL_KEY."),
    _a("fal-veo-31-fast", "fal.ai Google Veo 3.1 Fast", "video", "fal_video", "https://queue.fal.run",
       "fal-ai/veo3.1/fast", "FAL_KEY",
       extra={"i2v_model": "fal-ai/veo3.1/fast/image-to-video", "image_field": "image_url",
              "duration_field": "duration", "max_duration": 8},
       note="Text/image-to-video with native audio; 4/6/8-second shots; paid per second; requires FAL_KEY"),
    _a("replicate-video", "Replicate Wan 2.2", "video", "replicate_video", "https://api.replicate.com/v1",
       "wan-video/wan-2.2-t2v-fast", "REPLICATE_KEY",
       extra={"i2v_model": "wan-video/wan-2.2-i2v-fast"}, note="text->video + image->video"),
    _a("pollinations-video", "Pollinations Video", "video", "pollinations_video",
       "https://gen.pollinations.ai", "alibaba/wan-2.2-fast", "POLLINATIONS_KEY",
       extra={"max_duration": 5, "duration": 5},
       note="Wan 2.2 Fast currently returns fixed 5-second MP4 clips; API key and available balance/credits required; not guaranteed free"),
    # -------------------------------------------------- SPEECH-TO-TEXT ----
    _a("groq-stt", "Groq Whisper", "stt", "groq_stt", "https://api.groq.com/openai/v1",
       "whisper-large-v3-turbo", "GROQ_KEY", note="voice notes -> text"),
    _a("cf-stt", "Cloudflare Whisper", "stt", "cf_stt", CF, "@cf/openai/whisper", "CF_KEY"),
]

I2I_ADAPTERS = {"fal_image", "fal_queue_image", "cf_image"}
I2V_ADAPTERS = {"hf_ltx_video", "modelscope_video", "zai_video", "agnes_video", "fal_video", "replicate_video"}

USAGE = {}


# ------------------------------------------------------------- registry ----
def registry():
    saved = store.read_json("apis.json", None)
    if saved is None:
        saved = store.gh_get_json("data/apis-config.json", None)
    if not saved:
        return [dict(a) for a in DEFAULT_APIS]
    # When the owner enables Wonder Cloud, make its provider available even if
    # an older custom API registry was saved before this integration existed.
    out = [dict(item) for item in saved]
    # Migrate a saved legacy Pollinations image entry to the current authenticated Gen API.
    for item in out:
        if item.get("id") == "pollinations-image" and item.get("adapter") == "pollinations_image":
            item.update(base_url="https://gen.pollinations.ai", key_env="POLLINATIONS_KEY",
                        keyless=False, note="Current Gen API; requires a Pollinations API key and available balance/credits")
    # Add newly shipped media engines to existing owner-managed registries without
    # resetting the owner's enabled flags, keys, order, or custom provider edits.
    existing_ids = {item.get("id") for item in out}
    for provider_id in ("fal-h3-max-video", "fal-kling-45", "fal-veo-31-fast", "fal-nano-banana-21"):
        default = next((item for item in DEFAULT_APIS if item.get("id") == provider_id), None)
        if default and provider_id not in existing_ids:
            out.append(dict(default))
            existing_ids.add(provider_id)
    cloud_id = "wonder-cloud-chat"
    if (os.environ.get("WONDER_CLOUD_URL") and os.environ.get("WONDER_CLOUD_TOKEN")
            and not any(item.get("id") == cloud_id for item in out)):
        cloud = next((item for item in DEFAULT_APIS if item["id"] == cloud_id), None)
        if cloud:
            out.insert(0, dict(cloud))
    # Migrate every newly introduced built-in provider into older saved registries.
    # Preserve existing order, custom settings, keys, and disabled states; only append
    # provider IDs that are genuinely missing. This includes new chat, image, video,
    # and speech providers so an older runtime registry cannot hide new integrations.
    existing = {item.get("id") for item in out}
    for default in DEFAULT_APIS:
        if default.get("id") not in existing:
            out.append(dict(default))
            existing.add(default.get("id"))
    return out


def save_registry(reg):
    store.write_json("apis.json", reg)


def get(api_id):
    return next((r for r in registry() if r["id"] == api_id), None)


def _keys():
    return store.read_json("keys.json", {}) or {}


def set_key(api_id, value):
    k = _keys()
    if value:
        k[api_id] = value
    else:
        k.pop(api_id, None)
    store.write_json("keys.json", k)


def key_of(rec):
    if rec.get("keyless"):
        return "keyless"
    env = rec.get("key_env") or ""
    aliases = {
        "GROQ_KEY": ("GROQ_API_KEY",),
        "OPENROUTER_KEY": ("OPENROUTER_API_KEY",),
        # misspelled names that exist in the live Vercel project
        "HF_TOKEN": ("HUNGGING_FACE",),
        "UNOROUTER_KEY": ("UNROUTER_KEY",),
        "BRAVE_SEARCH_KEY": ("BRAVE_SEARCH_API_KEY",),
    }
    value = os.environ.get(env, "") if env else ""
    if not value:
        for alias in aliases.get(env, ()):
            value = os.environ.get(alias, "")
            if value:
                break
    return value or _keys().get(rec["id"], "")


def resolve_base(rec):
    base = rec["base_url"].rstrip("/")
    return re.sub(r"\{(\w+)\}", lambda m: os.environ.get(m.group(1), ""), base)


def why_not(rec):
    if not rec.get("enabled", True):
        return "switched off"
    if not key_of(rec):
        return f"no key (set {rec.get('key_env') or 'a key'} or paste one in Admin)"
    if re.search(r"\{\w+\}", rec["base_url"]):
        for var in re.findall(r"\{(\w+)\}", rec["base_url"]):
            if not os.environ.get(var):
                return f"needs {var}"
    return ""


def ready(rec):
    return not why_not(rec)


def active(rtype):
    return [r for r in registry() if r["type"] == rtype and ready(r)]


def capabilities(rec):
    adapter = rec.get("adapter", "")
    kind = rec.get("type", "")
    if kind == "image":
        return ["text-to-image"] + (["image-to-image"] if adapter in I2I_ADAPTERS else [])
    if kind == "video":
        return ["text-to-video"] + (["image-to-video"] if adapter in I2V_ADAPTERS else [])
    return [kind] if kind else []


def rank_candidates(records):
    """Keep configured order until evidence exists; then prefer providers with better observed reliability."""
    indexed = list(enumerate(records))
    def score(pair):
        index, rec = pair
        usage = USAGE.get(rec.get("id"), {})
        ok, failed = int(usage.get("ok", 0)), int(usage.get("fail", 0))
        total = ok + failed
        # Smoothed reliability prevents one lucky call from overwhelming a mature provider.
        reliability = (ok + 2.0) / (total + 4.0)
        return (reliability, -failed, -index)
    return [rec for _, rec in sorted(indexed, key=score, reverse=True)]


def public_view(rec):
    k = key_of(rec) if not rec.get("keyless") else ""
    d = {x: rec.get(x) for x in ("id", "name", "type", "adapter", "base_url", "model", "vision_model",
                                 "key_env", "enabled", "note", "keyless", "extra")}
    d["has_key"] = bool(k) or bool(rec.get("keyless"))
    d["key_hint"] = ("••••" + k[-4:]) if k else ""
    d["ready"] = ready(rec)
    d["capabilities"] = capabilities(rec)
    d["why_not"] = why_not(rec)
    d["usage"] = USAGE.get(rec["id"], {"ok": 0, "fail": 0, "last_error": ""})
    return d


def note(rec, ok, err=""):
    u = USAGE.setdefault(rec["id"], {"ok": 0, "fail": 0, "last_error": ""})
    u["ok" if ok else "fail"] += 1
    if not ok:
        u["last_error"] = str(err)[:240]


# ----------------------------------------------------------------- http ----
def http(method, url, **kw):
    kw.setdefault("timeout", 60)
    h = kw.setdefault("headers", {})
    h.setdefault("User-Agent", UA)
    return requests.request(method, url, **kw)


def check(r):
    if r.status_code >= 400:
        raise ProviderError(f"HTTP {r.status_code}: {r.text[:300]}")
    return r


def bearer(rec):
    return {"Authorization": "Bearer " + key_of(rec)}


def walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            yield k, v
            yield from walk(v)
    elif isinstance(o, list):
        for v in o:
            yield from walk(v)


def first_url(j, exts=()):
    for k, v in walk(j):
        if isinstance(v, str) and v.startswith("http"):
            if k in ("url", "image_url", "video_url", "video", "output") or (
                    exts and v.split("?")[0].lower().endswith(exts)):
                return v
    return None


def first_b64(j):
    for k, v in walk(j):
        if k in ("b64_json", "b64", "base64", "image") and isinstance(v, str) and len(v) > 500 \
                and not v.startswith("http"):
            return v
    return None


def split_data_uri(uri):
    """'data:image/png;base64,AAAA' -> ('image/png', bytes)."""
    m = re.match(r"data:([\w/+.-]+);base64,(.*)", uri, re.S)
    if not m:
        raise ProviderError("expected a data URI")
    return m.group(1), base64.b64decode(m.group(2))


def strip_prefix(uri):
    return uri.split(",", 1)[1] if uri.startswith("data:") else uri


# ------------------------------------------------- temp public images ----
_TMP = {}


def tmp_put(data: bytes, mime: str) -> str:
    now = time.time()
    for k in [k for k, v in _TMP.items() if v[2] < now]:
        _TMP.pop(k, None)
    tid = uuid.uuid4().hex[:16]
    _TMP[tid] = (data, mime, now + 1800)
    return tid


def tmp_get(tid):
    v = _TMP.get(tid)
    return v if v and v[2] > time.time() else None


# ----------------------------------------------------- replicate polling ----
def replicate_wait(j, rec, timeout=420, every=4):
    """Wait for a Replicate prediction and return the first output URL."""
    get_url = (j.get("urls") or {}).get("get")
    t0 = time.time()
    while True:
        st = j.get("status")
        if st == "succeeded":
            out = j.get("output")
            url = out[0] if isinstance(out, list) and out else out
            if isinstance(url, dict):
                url = first_url(url)
            if not (isinstance(url, str) and url.startswith("http")):
                raise ProviderError("Replicate finished without an output URL")
            return url
        if st in ("failed", "canceled"):
            raise ProviderError(f"Replicate {st}: {str(j.get('error'))[:200]}")
        if not get_url or time.time() - t0 > timeout:
            raise ProviderError("Replicate timed out")
        time.sleep(every)
        j = check(http("GET", get_url, headers=bearer(rec))).json()

 
def huggingface_models(limit=100):
    """List chat models currently exposed by the Hugging Face Inference Providers router."""
    token = os.environ.get("HF_TOKEN", "").strip()
    if not token:
        raise ProviderError("HF_TOKEN is not configured in the backend environment")
    response = check(http("GET", "https://router.huggingface.co/v1/models",
                          headers={"Authorization": "Bearer " + token}, timeout=25))
    payload = response.json()
    rows = payload.get("data", []) if isinstance(payload, dict) else []
    models = []
    for item in rows[:max(1, min(int(limit), 200))]:
        if not isinstance(item, dict) or not item.get("id"):
            continue
        models.append({"id": str(item["id"]), "created": item.get("created"),
                       "providers": item.get("providers") or item.get("provider") or [],
                       "owned_by": item.get("owned_by")})
    return models
