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
function sameSecret(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function authorized(request, env) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\\s+/i, "");
  return !!env.WONDER_CLOUD_TOKEN && sameSecret(token, env.WONDER_CLOUD_TOKEN);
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
async function chat(request, env) {
  if (!authorized(request, env)) return json({ error: "Cloud AI authorization failed" }, 401);
  const raw = await request.text();
  if (raw.length > MAX_CHAT_BYTES) return json({ error: "Chat request is too large" }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (!validateMessages(body.messages)) return json({ error: "Provide 1–24 text messages (each up to 12,000 characters)" }, 400);
  const model = safeModel(body.model, env);
  const input = { messages: body.messages, max_tokens: Math.max(64, Math.min(Number(body.max_tokens) || 1200, 2048)),
    temperature: Math.max(0, Math.min(Number(body.temperature) || 0.7, 1.5)) };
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
            while ((cut = buffer.indexOf("\\n")) >= 0) {
              const line = buffer.slice(0, cut).trim(); buffer = buffer.slice(cut + 1);
              if (!line.startsWith("data:")) continue;
              const data = line.slice(5).trim();
              if (!data || data === "[DONE]") continue;
              try {
                const packet = JSON.parse(data);
                const token = typeof packet.response === "string" ? packet.response :
                  (packet.choices?.[0]?.delta?.content || "");
                if (token) controller.enqueue(encoder.encode("data: " + JSON.stringify({ choices: [{ index: 0, delta: { content: token } }] }) + "\\n\\n"));
              } catch { /* ignore keepalive frames */ }
            }
            if (part.done) break;
          }
          if (buffer.trim().startsWith("data:")) {
            try {
              const packet = JSON.parse(buffer.trim().slice(5).trim());
              const token = typeof packet.response === "string" ? packet.response : "";
              if (token) controller.enqueue(encoder.encode("data: " + JSON.stringify({ choices: [{ index: 0, delta: { content: token } }] }) + "\\n\\n"));
            } catch {}
          }
          controller.enqueue(encoder.encode("data: [DONE]\\n\\n"));
          controller.close();
        } catch {
          controller.enqueue(encoder.encode("data: " + JSON.stringify({ error: { message: "Cloud model stream interrupted" } }) + "\\n\\n"));
          controller.close();
        } finally { reader.releaseLock(); }
      }
    });
    return new Response(stream, { headers: { "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform", "connection": "keep-alive" } });
  }
  const result = await env.AI.run(model, input);
  const answer = typeof result?.response === "string" ? result.response :
    (typeof result === "string" ? result : "");
  if (!answer.trim()) return json({ error: "Cloud model returned an empty response" }, 502);
  return json({ id: crypto.randomUUID(), object: "chat.completion", model,
    choices: [{ index: 0, message: { role: "assistant", content: answer }, finish_reason: "stop" }] });
}
async function storage(request, env, key) {
  if (!authorized(request, env)) return json({ error: "Cloud storage authorization failed" }, 401);
  if (!env.WONDER_FILES || !env.DB) return json({ error: "R2 or D1 binding is missing" }, 503);
  if (request.method === "PUT") {
    const type = (request.headers.get("Content-Type") || "application/octet-stream").split(";")[0];
    if (!/^(image\\/|video\\/|audio\\/|application\\/pdf$|text\\/)/.test(type)) return json({ error: "File type is not allowed" }, 415);
    const data = await request.arrayBuffer();
    if (!data.byteLength || data.byteLength > MAX_FILE_BYTES) return json({ error: "File must be between 1 byte and 25 MB" }, 413);
    const object = await env.WONDER_FILES.put(key, data, { httpMetadata: { contentType: type } });
    await env.DB.prepare("INSERT INTO stored_objects(object_key,content_type,size_bytes,etag) VALUES(?,?,?,?) ON CONFLICT(object_key) DO UPDATE SET content_type=excluded.content_type,size_bytes=excluded.size_bytes,etag=excluded.etag,updated_at=CURRENT_TIMESTAMP")
      .bind(key, type, data.byteLength, object.httpEtag || "").run();
    return json({ ok: true, key, size: data.byteLength, content_type: type, etag: object.httpEtag || "" }, 201);
  }
  if (request.method === "GET") {
    const object = await env.WONDER_FILES.get(key);
    if (!object) return json({ error: "Object not found" }, 404);
    return new Response(object.body, { headers: { "content-type": object.httpMetadata?.contentType || "application/octet-stream",
      "content-length": String(object.size), "cache-control": "private, max-age=60", "etag": object.httpEtag || "" } });
  }
  if (request.method === "DELETE") {
    await env.WONDER_FILES.delete(key);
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
        return json({ ok: true, service: "Wonder AI Cloud", llm: !!env.AI,
          storage: !!env.WONDER_FILES, metadata: !!env.DB, default_model: env.DEFAULT_MODEL || null }, 200, headers);
      }
      if (url.pathname === "/v1/chat/completions" && request.method === "POST")
        return await chat(request, env);
      if (url.pathname === "/v1/storage" && request.method === "GET") {
        if (!authorized(request, env)) return json({ error: "Cloud storage authorization failed" }, 401, headers);
        const prefix = (url.searchParams.get("prefix") || "").slice(0, 100);
        const rows = await env.DB.prepare("SELECT object_key,content_type,size_bytes,created_at,updated_at FROM stored_objects WHERE object_key LIKE ? ORDER BY updated_at DESC LIMIT 100")
          .bind(prefix + "%").all();
        return json({ ok: true, objects: rows.results || [] }, 200, headers);
      }
      if (url.pathname.startsWith("/v1/storage/")) {
        const key = safeKey(url.pathname.slice("/v1/storage/".length));
        if (!key) return json({ error: "Invalid storage key" }, 400, headers);
        return await storage(request, env, key);
      }
      return json({ error: "Not found" }, 404, headers);
    } catch (error) {
      return json({ error: "Cloud service error: " + String(error?.message || error).slice(0, 180) }, 500, headers);
    }
  }
};
