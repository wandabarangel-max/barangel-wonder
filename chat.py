"""Chat router (fallback chain), speech-to-text, and API tests."""
import re
import time

import apis
import prompts
import search
from apis import (http, check, bearer, resolve_base, key_of, note, active,
                  ProviderError, AllFailed, FALLBACK_DELAY)

THINK = re.compile(r"<think>.*?</think>", re.S)


def _clean(messages):
    out = []
    for m in (messages or [])[-24:]:
        role = "assistant" if m.get("role") in ("assistant", "ai") else "user"
        c = str(m.get("content") or "")[:7000]
        if c.strip():
            out.append({"role": role, "content": c})
    return out


def _with_images(msgs, images):
    if not images:
        return msgs
    msgs = [dict(m) for m in msgs]
    for i in range(len(msgs) - 1, -1, -1):
        if msgs[i]["role"] == "user":
            parts = [{"type": "text", "text": msgs[i]["content"] or "Describe this image."}]
            parts += [{"type": "image_url", "image_url": {"url": im}} for im in images]
            msgs[i]["content"] = parts
            break
    return msgs


def openai_chat(rec, msgs, images, max_tokens, temperature):
    base = resolve_base(rec)
    model = rec.get("vision_model") if images else rec["model"]
    body = {"model": model, "messages": _with_images(msgs, images),
            "temperature": temperature, "max_tokens": max_tokens}
    body.update(rec.get("extra") or {})
    headers = {} if rec.get("keyless") else bearer(rec)
    r = check(http("POST", base + "/chat/completions", headers=headers, json=body, timeout=90))
    msg = (r.json().get("choices") or [{}])[0].get("message") or {}
    text = THINK.sub("", msg.get("content") or "").strip()
    if not text:
        raise ProviderError("empty reply")
    return text, model


def route_chat(messages, mode="general", agent=None, images=None, web=False,
               max_tokens=1500, temperature=0.7, memory_context=""):
    msgs = _clean(messages)
    if not msgs or msgs[-1]["role"] != "user":
        raise ProviderError("send at least one user message")
    system = prompts.build(mode, agent)
    if memory_context:
        system += "\\n\\nBARANGEL KNOWLEDGE MEMORY (user-approved saved context; use only when relevant, do not assume it is always current):\\n" + str(memory_context)[:6000]

    sources = []
    if web:
        q = re.sub(r"\s+", " ", msgs[-1]["content"])[:200]
        try:
            sources = search.quick(q)
        except Exception:
            sources = []
        if sources:
            lines = [f"[{i + 1}] {s['title']} ({s['source']}): {s.get('snippet', '')[:260]} - {s.get('url', '')}"
                     for i, s in enumerate(sources)]
            system += ("\n\nWEB RESULTS (live, just fetched). Use them when relevant, cite as [1], [2]; "
                       "if they do not answer the question say so:\n" + "\n".join(lines))

    full = [{"role": "system", "content": system}] + msgs
    need_vision = bool(images)
    cands = [r for r in active("chat") if not need_vision or r.get("vision_model")]
    errors = []
    for rec in cands:
        try:
            text, model = openai_chat(rec, full, images if need_vision else None, max_tokens, temperature)
            note(rec, True)
            return {"reply": text, "provider": rec["name"], "model": model, "sources": sources}
        except Exception as e:
            note(rec, False, e)
            errors.append(f"{rec['name']}: {str(e)[:140]}")
            time.sleep(FALLBACK_DELAY)
    if not cands:
        errors.append("no chat provider is ready" + (" for images" if need_vision else ""))
    raise AllFailed(errors)


def route_chat_stream(messages, mode="general", agent=None, images=None, web=False,
                      max_tokens=1500, temperature=0.7, memory_context=""):
    """Yield OpenAI-compatible chat deltas, falling back before the first token."""
    import json

    msgs = _clean(messages)
    if not msgs or msgs[-1]["role"] != "user":
        raise ProviderError("send at least one user message")
    system = prompts.build(mode, agent)
    if memory_context:
        system += "\\n\\nBARANGEL KNOWLEDGE MEMORY (user-approved saved context; use only when relevant, do not assume it is always current):\\n" + str(memory_context)[:6000]
    sources = []
    if web:
        q = re.sub(r"\s+", " ", str(msgs[-1]["content"]))[:200]
        try:
            sources = search.quick(q)
        except Exception:
            sources = []
        if sources:
            lines = [f"[{i + 1}] {item['title']} ({item['source']}): {item.get('snippet', '')[:260]} - {item.get('url', '')}"
                     for i, item in enumerate(sources)]
            system += ("\n\nWEB RESULTS (live, just fetched). Use them when relevant, cite as [1], [2]; "
                       "if they do not answer the question say so:\n" + "\n".join(lines))

    full = [{"role": "system", "content": system}] + msgs
    need_vision = bool(images)
    cands = [r for r in active("chat") if not need_vision or r.get("vision_model")]
    errors = []
    for rec in cands:
        emitted = False
        response = None
        try:
            base = resolve_base(rec)
            model = rec.get("vision_model") if need_vision else rec["model"]
            body = {"model": model, "messages": _with_images(full, images if need_vision else None),
                    "temperature": temperature, "max_tokens": max_tokens, "stream": True}
            body.update(rec.get("extra") or {})
            headers = {} if rec.get("keyless") else bearer(rec)
            response = check(http("POST", base + "/chat/completions", headers=headers,
                                  json=body, timeout=(15, 120), stream=True))
            for raw in response.iter_lines(decode_unicode=True):
                if not raw:
                    continue
                line = raw.decode("utf-8", "replace") if isinstance(raw, bytes) else raw
                if not line.startswith("data:"):
                    continue
                payload = line[5:].strip()
                if payload == "[DONE]":
                    break
                try:
                    packet = json.loads(payload)
                except ValueError:
                    continue
                choices = packet.get("choices") or []
                delta = (choices[0].get("delta") or {}).get("content") if choices else None
                if isinstance(delta, str) and delta:
                    emitted = True
                    yield {"type": "delta", "text": delta}
            if not emitted:
                raise ProviderError("provider returned an empty stream")
            note(rec, True)
            yield {"type": "done", "provider": rec["name"], "model": model, "sources": sources}
            return
        except GeneratorExit:
            raise
        except Exception as e:
            note(rec, False, e)
            errors.append(f"{rec['name']}: {str(e)[:140]}")
            if emitted:
                yield {"type": "error", "error": "The provider connection ended before the response completed."}
                return
            time.sleep(FALLBACK_DELAY)
        finally:
            if response is not None:
                try:
                    response.close()
                except Exception:
                    pass
    if not cands:
        errors.append("no chat provider is ready" + (" for images" if need_vision else ""))
    raise AllFailed(errors)


# ------------------------------------------------------------------ STT ----
def transcribe(data: bytes, filename: str, mime: str):
    errors = []
    for rec in active("stt"):
        try:
            base = resolve_base(rec)
            if rec["adapter"] == "groq_stt":
                r = check(http("POST", base + "/audio/transcriptions", headers=bearer(rec),
                               files={"file": (filename, data, mime)},
                               data={"model": rec["model"], "response_format": "json"}, timeout=90))
                text = r.json().get("text", "")
            elif rec["adapter"] == "cf_stt":
                h = bearer(rec)
                h["Content-Type"] = "application/octet-stream"
                r = check(http("POST", f"{base}/ai/run/{rec['model']}", headers=h, data=data, timeout=90))
                text = (r.json().get("result") or {}).get("text", "")
            else:
                continue
            note(rec, True)
            return {"text": text.strip(), "provider": rec["name"]}
        except Exception as e:
            note(rec, False, e)
            errors.append(f"{rec['name']}: {str(e)[:140]}")
            time.sleep(FALLBACK_DELAY)
    raise AllFailed(errors)


# ----------------------------------------------------------------- test ----
def test_api(rec):
    """Cheap connectivity test used by Admin -> API Manager."""
    reason = apis.why_not(rec)
    if reason and not (reason == "switched off"):
        return {"ok": False, "error": reason}
    out = {"ok": True, "message": "key present"}
    t0 = time.time()
    try:
        if rec["adapter"] == "openai_chat":
            text, model = openai_chat(rec, [{"role": "user", "content": "Reply with the single word OK"}],
                                      None, 16, 0)
            out["message"] = f"replied: {text[:40]}"
        if rec["adapter"] in ("openai_chat", "openai_image"):
            try:
                r = http("GET", resolve_base(rec) + "/models",
                         headers={} if rec.get("keyless") else bearer(rec), timeout=20)
                if r.status_code == 200:
                    data = r.json().get("data") or []
                    out["models"] = [m.get("id") for m in data if isinstance(m, dict)][:60]
            except Exception:
                pass
        if rec["adapter"] not in ("openai_chat",):
            out["message"] = "key present. Generation is tested from Studio (it costs free credits)."
    except Exception as e:
        return {"ok": False, "error": str(e)[:300], "ms": int((time.time() - t0) * 1000)}
    out["ms"] = int((time.time() - t0) * 1000)
    return out
