const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const MAX_CHAT_BYTES = 96 * 1024;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const encoder = new TextEncoder();

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...headers } });
}
function cors(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.CORS_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean);
  const headers = { "Vary": "Origin", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Authorization,Content-Type", "Access-Control-Max-Age": "86400" };
  if (allowed.includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}
function withCors(response, headers) {
  const merged = new Headers(response.headers);
  for (const [name, value] of Object.entries(headers)) merged.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers: merged });
}
function sameSecret(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function secret(env, ...names) {
  for (const name of names) if (typeof env[name] === "string" && env[name].trim()) return env[name].trim();
  return "";
}
function authorized(request, env) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const expected = secret(env, "WONDER_CLOUD_TOKEN");
  return !!expected && sameSecret(token, expected);
}
function safeKey(raw) {
  let key;
  try { key = decodeURIComponent(raw); } catch { return ""; }
  if (!key || key.length > 180 || key.startsWith("/") || key.includes("..") ||
      !/^[a-zA-Z0-9/_ .-]+$/.test(key)) return "";
  return key;
}
function safeModel(requested, env) {
  const models = (env.ALLOWED_MODELS || env.DEFAULT_MODEL || "@cf/meta/llama-3.1-8b-instruct-fp8-fast")
    .split(",").map(x => x.trim()).filter(Boolean);
  return models.includes(requested) ? requested : (models[0] || "@cf/meta/llama-3.1-8b-instruct-fp8-fast");
}
function validateMessages(messages) {
  if (!Array.isArray(messages) || !messages.length || messages.length > 24) return false;
  return messages.every(m => m && ["system", "user", "assistant"].includes(m.role) &&
    typeof m.content === "string" && m.content.length <= 12000);
}
async function externalChat(body, env, input) {
  const order = (body.provider ? [body.provider] : (env.PROVIDER_ORDER || "groq,openrouter,workers-ai").split(","))
    .map(x => String(x).trim().toLowerCase()).filter(x => ["groq", "openrouter"].includes(x));
  const fetcher = env.fetch || fetch;
  for (const provider of order) {
    const key = provider === "groq"
      ? secret(env, "GROQ_API_KEY", "GROQ_KEY")
      : secret(env, "OPENROUTER_API_KEY", "OPENROUTER_KEY", "UNOROUTER_KEY");
    if (!key) continue;
    const fallbackModel = provider === "groq"
      ? (env.GROQ_MODEL || "openai/gpt-oss-120b")
      : (env.OPENROUTER_MODEL || "openrouter/free");
    const requestedModel = typeof body.model === "string" && body.model && !body.model.startsWith("@cf/")
      ? body.model : fallbackModel;
    const endpoint = provider === "groq"
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://openrouter.ai/api/v1/chat/completions";
    const headers = { "Authorization": "Bearer " + key, "Content-Type": "application/json" };
    if (provider === "openrouter") {
      headers["HTTP-Referer"] = env.APP_ORIGIN || "https://wandabarangel-max.github.io";
      headers["X-Title"] = "barAngel Wonder AI";
    }
    try {
      const upstream = await fetcher(endpoint, {
        method: "POST", headers,
        body: JSON.stringify({ model: requestedModel, messages: input.messages,
          max_tokens: input.max_tokens, temperature: input.temperature, stream: !!body.stream })
      });
      if (!upstream.ok) {
        const detail = (await upstream.text()).slice(0, 240);
        if (upstream.status === 429 || upstream.status >= 500) continue;
        return json({ error: provider + " request failed (" + upstream.status + ")" +
          (detail ? ": " + detail : "") }, 502);
      }
      if (body.stream) {
        return new Response(upstream.body, { status: 200, headers: {
          "content-type": upstream.headers.get("content-type") || "text/event-stream; charset=utf-8",
          "cache-control": "no-cache, no-transform",
          "x-wonder-provider": provider
        }});
      }
      const data = await upstream.json();
      if (!data?.choices?.[0]?.message?.content) continue;
      data.model = data.model || requestedModel;
      data.provider = provider;
      return json(data);
    } catch {
      continue;
    }
  }
  return null;
}
async function chat(request, env, requireToken = true) {
  if (requireToken && !authorized(request, env)) return json({ error: "Cloud AI authorization failed" }, 401);
  const raw = await request.text();
  if (raw.length > MAX_CHAT_BYTES) return json({ error: "Chat request is too large" }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (!validateMessages(body.messages)) return json({ error: "Provide 1–24 text messages (each up to 12,000 characters)" }, 400);
  const input = { messages: body.messages, max_tokens: Math.max(64, Math.min(Number(body.max_tokens) || 1200, 2048)),
    temperature: Math.max(0, Math.min(Number(body.temperature) || 0.7, 1.5)) };
  const external = await externalChat(body, env, input);
  if (external) return external;
  const model = safeModel(body.model, env);
  if (body.stream) {
    const upstream = await env.AI.run(model, { ...input, stream: true });
    const source = upstream instanceof Response ? upstream.body : upstream;
    if (!source || !source.getReader) return json({ error: "The selected model does not support streaming" }, 502);
    const reader = source.getReader();
    const stream = new ReadableStream({
      async start(controller) {
        let buffer = "";
        try {
          while (true) {
            const part = await reader.read();
            buffer += new TextDecoder().decode(part.value || new Uint8Array(), { stream: !part.done });
            let cut;
            while ((cut = buffer.indexOf("\n")) >= 0) {
              const line = buffer.slice(0, cut).trim(); buffer = buffer.slice(cut + 1);
              if (!line.startsWith("data:")) continue;
              const data = line.slice(5).trim();
              if (!data || data === "[DONE]") continue;
              try {
                const packet = JSON.parse(data);
                const token = typeof packet.response === "string" ? packet.response :
                  (packet.choices?.[0]?.delta?.content || "");
                if (token) controller.enqueue(encoder.encode("data: " + JSON.stringify({ choices: [{ index: 0, delta: { content: token } }] }) + "\n\n"));
              } catch { /* ignore keepalive frames */ }
            }
            if (part.done) break;
          }
          if (buffer.trim().startsWith("data:")) {
            try {
              const packet = JSON.parse(buffer.trim().slice(5).trim());
              const token = typeof packet.response === "string" ? packet.response : "";
              if (token) controller.enqueue(encoder.encode("data: " + JSON.stringify({ choices: [{ index: 0, delta: { content: token } }] }) + "\n\n"));
            } catch {}
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch {
          controller.enqueue(encoder.encode("data: " + JSON.stringify({ error: { message: "Cloud model stream interrupted" } }) + "\n\n"));
          controller.close();
        } finally { reader.releaseLock(); }
      }
    });
    return new Response(stream, { headers: { "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform", "connection": "keep-alive",
      "x-wonder-provider": "workers-ai" } });
  }
  const result = await env.AI.run(model, input);
  const answer = typeof result?.response === "string" ? result.response :
    (typeof result === "string" ? result : "");
  if (!answer.trim()) return json({ error: "Cloud model returned an empty response" }, 502);
  return json({ id: crypto.randomUUID(), object: "chat.completion", model,
    choices: [{ index: 0, message: { role: "assistant", content: answer }, finish_reason: "stop" }], provider: "workers-ai" });
}

async function consumePublicChatQuota(request, env) {
  if (!env.DB) return { ok: false, status: 503, error: "Wonder AI rate-limit database is not configured" };
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(ip));
  const clientHash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  const windowStart = Math.floor(Date.now() / 60000);
  const row = await env.DB.prepare(
    "INSERT INTO api_rate_limits(client_hash,window_start,request_count) VALUES(?,?,1) " +
    "ON CONFLICT(client_hash) DO UPDATE SET " +
    "request_count=CASE WHEN api_rate_limits.window_start=excluded.window_start THEN api_rate_limits.request_count+1 ELSE 1 END, " +
    "window_start=excluded.window_start RETURNING request_count"
  ).bind(clientHash, windowStart).first();
  const limit = Math.max(1, Math.min(Number(env.CHAT_RATE_LIMIT_PER_MINUTE) || 20, 60));
  return row && row.request_count <= limit
    ? { ok: true }
    : { ok: false, status: 429, error: "Wonder AI is receiving too many requests from this connection. Please wait a minute and try again." };
}
function legacyChatStream(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const provider = response.headers.get("x-wonder-provider") || "cloud-ai";
  const stream = new ReadableStream({
    async start(controller) {
      let buffer = "";
      const emit = value => controller.enqueue(encoder.encode("data: " + JSON.stringify(value) + "\n\n"));
      const parseFrame = frame => {
        const data = frame.split("\n").filter(line => line.startsWith("data:"))
          .map(line => line.slice(5).trim()).join("\n");
        if (!data || data === "[DONE]") return;
        try {
          const packet = JSON.parse(data);
          if (packet.error) { emit({ type: "error", error: packet.error.message || "The AI provider failed." }); return; }
          const token = packet.choices?.[0]?.delta?.content;
          if (typeof token === "string" && token) emit({ type: "delta", text: token });
        } catch { /* Ignore provider keepalive frames. */ }
      };
      try {
        while (true) {
          const part = await reader.read();
          buffer += decoder.decode(part.value || new Uint8Array(), { stream: !part.done });
          buffer = buffer.replace(/\r\n/g, "\n");
          let cut;
          while ((cut = buffer.indexOf("\n\n")) >= 0) {
            parseFrame(buffer.slice(0, cut));
            buffer = buffer.slice(cut + 2);
          }
          if (part.done) break;
        }
        if (buffer.trim()) parseFrame(buffer);
        emit({ type: "done", provider, sources: [], memory_saved: false });
        controller.close();
      } catch {
        emit({ type: "error", error: "The direct Cloudflare chat stream was interrupted." });
        controller.close();
      } finally { reader.releaseLock(); }
    }
  });
  return new Response(stream, { headers: {
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache, no-transform",
    "connection": "keep-alive"
  }});
}
async function publicChat(request, env, stream = false) {
  const quota = await consumePublicChatQuota(request, env);
  if (!quota.ok) return json({ error: quota.error }, quota.status);
  const raw = await request.text();
  if (raw.length > MAX_CHAT_BYTES) return json({ error: "Chat request is too large" }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body))
    return json({ error: "A JSON chat request object is required" }, 400);
  body.stream = stream;
  const internal = new Request("https://wonder-internal/v1/chat/completions", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  const upstream = await chat(internal, env, false);
  if (!upstream.ok) return upstream;
  if (stream) return legacyChatStream(upstream);
  const data = await upstream.json();
  return json({
    reply: data.choices?.[0]?.message?.content || "",
    provider: data.provider || "workers-ai",
    sources: [],
    memory_saved: false
  });
}
function supabaseObjectUrl(env, key) {
  const base = String(env.SUPABASE_URL || "").replace(/\/+$/, "");
  const bucket = encodeURIComponent(env.SUPABASE_BUCKET || "wonder-files");
  const path = key.split("/").map(encodeURIComponent).join("/");
  return base + "/storage/v1/object/" + bucket + "/" + path;
}
function supabaseHeaders(env, extra = {}) {
  const serviceKey = secret(env, "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE", "Supabase");
  return { "Authorization": "Bearer " + serviceKey,
    "apikey": serviceKey, ...extra };
}
async function upstreamError(response) {
  const detail = (await response.text()).slice(0, 240);
  return json({ error: "Supabase Storage request failed (" + response.status + ")" +
    (detail ? ": " + detail : "") }, response.status >= 400 && response.status < 500 ? 502 : 503);
}
async function storage(request, env, key) {
  if (!authorized(request, env)) return json({ error: "Cloud storage authorization failed" }, 401);
  if (!env.SUPABASE_URL || !secret(env, "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE", "Supabase") || !env.DB)
    return json({ error: "Supabase Storage credentials or D1 metadata binding are missing" }, 503);
  const fetcher = env.fetch || fetch;
  if (request.method === "PUT") {
    const type = (request.headers.get("Content-Type") || "application/octet-stream").split(";")[0];
    if (!/^(image\/|video\/|audio\/|application\/pdf$|application\/json$|text\/)/.test(type)) return json({ error: "File type is not allowed" }, 415);
    const data = await request.arrayBuffer();
    if (!data.byteLength || data.byteLength > MAX_FILE_BYTES) return json({ error: "File must be between 1 byte and 25 MB" }, 413);
    const upstream = await fetcher(supabaseObjectUrl(env, key), {
      method: "POST", headers: supabaseHeaders(env, { "Content-Type": type, "x-upsert": "true" }), body: data
    });
    if (!upstream.ok) return upstreamError(upstream);
    const etag = upstream.headers.get("ETag") || "";
    await env.DB.prepare("INSERT INTO stored_objects(object_key,content_type,size_bytes,etag) VALUES(?,?,?,?) ON CONFLICT(object_key) DO UPDATE SET content_type=excluded.content_type,size_bytes=excluded.size_bytes,etag=excluded.etag,updated_at=CURRENT_TIMESTAMP")
      .bind(key, type, data.byteLength, etag).run();
    return json({ ok: true, key, size: data.byteLength, content_type: type, etag }, 201);
  }
  if (request.method === "GET") {
    const upstream = await fetcher(supabaseObjectUrl(env, key), {
      method: "GET", headers: supabaseHeaders(env)
    });
    if (upstream.status === 404) return json({ error: "Object not found" }, 404);
    if (!upstream.ok) return upstreamError(upstream);
    const data = await upstream.arrayBuffer();
    return new Response(data, { headers: { "content-type": upstream.headers.get("Content-Type") || "application/octet-stream",
      "content-length": String(data.byteLength), "cache-control": "private, max-age=60",
      "etag": upstream.headers.get("ETag") || "" } });
  }
  if (request.method === "DELETE") {
    const base = String(env.SUPABASE_URL).replace(/\/+$/, "");
    const bucket = encodeURIComponent(env.SUPABASE_BUCKET || "wonder-files");
    const upstream = await fetcher(base + "/storage/v1/object/" + bucket, {
      method: "DELETE", headers: supabaseHeaders(env, { "Content-Type": "application/json" }),
      body: JSON.stringify({ prefixes: [key] })
    });
    if (!upstream.ok) return upstreamError(upstream);
    await env.DB.prepare("DELETE FROM stored_objects WHERE object_key=?").bind(key).run();
    return json({ ok: true, deleted: key });
  }
  return json({ error: "Method not allowed" }, 405);
}
export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    try {
      if (url.pathname === "/health" && request.method === "GET") {
        return json({ ok: true, service: "Wonder AI Direct Core",
          llm: !!(env.AI || secret(env, "GROQ_API_KEY", "GROQ_KEY") || secret(env, "OPENROUTER_API_KEY", "OPENROUTER_KEY", "UNOROUTER_KEY")),
          providers: { groq: !!secret(env, "GROQ_API_KEY", "GROQ_KEY"), openrouter: !!secret(env, "OPENROUTER_API_KEY", "OPENROUTER_KEY", "UNOROUTER_KEY"), workers_ai: !!env.AI },
          storage: !!(env.SUPABASE_URL && secret(env, "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE", "Supabase")),
          storage_config: {
            supabase_url: !!String(env.SUPABASE_URL || "").trim(),
            service_key: !!secret(env, "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE", "Supabase"),
            d1_binding: !!env.DB
          },
          metadata: !!env.DB, storage_provider: "supabase", default_model: env.DEFAULT_MODEL || null }, 200, headers);
      }
      if (url.pathname === "/api/chat" && request.method === "POST")
        return withCors(await publicChat(request, env, false), headers);
      if (url.pathname === "/api/chat/stream" && request.method === "POST")
        return withCors(await publicChat(request, env, true), headers);
      if (url.pathname === "/v1/chat/completions" && request.method === "POST")
        return withCors(await chat(request, env), headers);
      if (url.pathname === "/v1/storage" && request.method === "GET") {
        if (!authorized(request, env)) return withCors(json({ error: "Cloud storage authorization failed" }, 401), headers);
        if (!env.DB) return withCors(json({ error: "D1 metadata binding is missing" }, 503), headers);
        const prefix = (url.searchParams.get("prefix") || "").slice(0, 100);
        const rows = await env.DB.prepare("SELECT object_key,content_type,size_bytes,created_at,updated_at FROM stored_objects WHERE object_key LIKE ? ORDER BY updated_at DESC LIMIT 100")
          .bind(prefix + "%").all();
        return withCors(json({ ok: true, objects: rows.results || [] }), headers);
      }
      if (url.pathname.startsWith("/v1/storage/")) {
        const key = safeKey(url.pathname.slice("/v1/storage/".length));
        if (!key) return withCors(json({ error: "Invalid storage key" }, 400), headers);
        return withCors(await storage(request, env, key), headers);
      }
      return withCors(json({ error: "Not found" }, 404), headers);
    } catch (error) {
      return withCors(json({ error: "Cloud service error: " + String(error?.message || error).slice(0, 180) }, 500), headers);
    }
  }
};
