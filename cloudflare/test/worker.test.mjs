import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const token = "wonder-test-secret";
const headers = { Authorization: "Bearer " + token, "Content-Type": "application/json" };

function env(overrides = {}) {
  const objects = new Map();
  return {
    WONDER_CLOUD_TOKEN: token,
    SUPABASE_URL: "https://project.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
    SUPABASE_BUCKET: "wonder-files",
    DEFAULT_MODEL: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
    ALLOWED_MODELS: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
    AI: { run: async () => ({ response: "Hello from Wonder Cloud" }) },
    fetch: async (url, init = {}) => {
      const parsed = new URL(url);
      const key = decodeURIComponent(parsed.pathname.split("/").slice(5).join("/"));
      if (init.method === "POST" && parsed.pathname.includes("/storage/v1/object/")) {
        objects.set(key, { data: new Uint8Array(init.body), type: init.headers["Content-Type"] });
        return new Response(JSON.stringify({ Key: key }), { status: 200, headers: { ETag: "test-etag" } });
      }
      if (init.method === "GET") {
        const item = objects.get(key);
        if (!item) return new Response("Not found", { status: 404 });
        return new Response(item.data, { status: 200, headers: { "Content-Type": item.type, ETag: "test-etag" } });
      }
      if (init.method === "DELETE") {
        const body = JSON.parse(init.body);
        for (const item of body.prefixes) objects.delete(item);
        return new Response("{}", { status: 200 });
      }
      return new Response("Not found", { status: 404 });
    },
    DB: {
      prepare: () => ({
        bind: () => ({
          run: async () => ({ success: true }),
          all: async () => ({ results: [] }),
          first: async () => ({ request_count: 1 }),
        }),
      }),
    },
    ...overrides,
  };
}

test("health endpoint reports configured cloud services", async () => {
  const response = await worker.fetch(new Request("https://wonder.test/health"), env());
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.llm, true);
  assert.equal(data.storage, true);
  assert.deepEqual(data.storage_config, { supabase_url: true, service_key: true, d1_binding: true });
  assert.equal(data.storage_provider, "supabase");
  assert.equal(data.metadata, true);
});

test("chat endpoint rejects requests without the server token", async () => {
  const response = await worker.fetch(new Request("https://wonder.test/v1/chat/completions", {
    method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env());
  assert.equal(response.status, 401);
});

test("chat endpoint returns OpenAI-compatible completion data", async () => {
  const response = await worker.fetch(new Request("https://wonder.test/v1/chat/completions", {
    method: "POST", headers, body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env());
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.choices[0].message.content, "Hello from Wonder Cloud");
});

test("owner-configured Groq route is used without exposing its key", async () => {
  let observedAuthorization = "";
  const response = await worker.fetch(new Request("https://wonder.test/v1/chat/completions", {
    method: "POST", headers, body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env({
    GROQ_API_KEY: "owner-only-test-key",
    fetch: async (_url, init) => {
      observedAuthorization = init.headers.Authorization;
      return new Response(JSON.stringify({ id: "test", choices: [{ message: { role: "assistant", content: "Groq answer" } }] }), {
        status: 200, headers: { "content-type": "application/json" }
      });
    }
  }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.choices[0].message.content, "Groq answer");
  assert.equal(data.provider, "groq");
  assert.equal(observedAuthorization, "Bearer owner-only-test-key");
  assert.equal(JSON.stringify(data).includes("owner-only-test-key"), false);
});

test("Groq rate limit falls through to owner-configured OpenRouter", async () => {
  const attempted = [];
  const response = await worker.fetch(new Request("https://wonder.test/v1/chat/completions", {
    method: "POST", headers, body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env({
    GROQ_API_KEY: "groq-owner-key",
    OPENROUTER_API_KEY: "openrouter-owner-key",
    fetch: async (url) => {
      attempted.push(String(url));
      if (String(url).includes("api.groq.com")) return new Response("rate limited", { status: 429 });
      return new Response(JSON.stringify({ id: "test", choices: [{ message: { role: "assistant", content: "Fallback answer" } }] }), {
        status: 200, headers: { "content-type": "application/json" }
      });
    }
  }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.choices[0].message.content, "Fallback answer");
  assert.equal(data.provider, "openrouter");
  assert.equal(attempted.length, 2);
});

test("streaming chat converts Workers AI chunks to OpenAI SSE", async () => {
  const ai = { run: async (_model, input) => {
    assert.equal(input.stream, true);
    return new ReadableStream({ start(controller) {
      controller.enqueue(new TextEncoder().encode('data: {"response":"Hello"}\n\n'));
      controller.close();
    }});
  }};
  const response = await worker.fetch(new Request("https://wonder.test/v1/chat/completions", {
    method: "POST", headers, body: JSON.stringify({ stream: true, messages: [{ role: "user", content: "hello" }] }),
  }), env({ AI: ai }));
  const body = await response.text();
  assert.equal(response.status, 200);
  assert.match(body, /"delta":\{"content":"Hello"\}/);
  assert.match(body, /data: \[DONE\]/);
});

test("storage rejects path traversal", async () => {
  const response = await worker.fetch(new Request("https://wonder.test/v1/storage/%2E%2E%2Fsecret", {
    headers: { Authorization: "Bearer " + token },
  }), env());
  assert.equal(response.status, 400);
});


test("Supabase storage accepts JSON contact-message objects", async () => {
  const bindings = env();
  const payload = JSON.stringify({ name: "Test visitor", message: "Contact message test" });
  const upload = await worker.fetch(new Request("https://wonder.test/v1/storage/contact/inbox/test.json", {
    method: "PUT", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: payload,
  }), bindings);
  assert.equal(upload.status, 201);
  const download = await worker.fetch(new Request("https://wonder.test/v1/storage/contact/inbox/test.json", {
    headers: { Authorization: "Bearer " + token },
  }), bindings);
  assert.equal(download.status, 200);
  assert.equal(download.headers.get("content-type"), "application/json");
  assert.equal(await download.text(), payload);
});

test("Supabase storage uploads, downloads and deletes authenticated image objects", async () => {
  const bindings = env();
  const upload = await worker.fetch(new Request("https://wonder.test/v1/storage/gallery/test.png", {
    method: "PUT", headers: { Authorization: "Bearer " + token, "Content-Type": "image/png" },
    body: new Uint8Array([1, 2, 3, 4]),
  }), bindings);
  assert.equal(upload.status, 201);
  const download = await worker.fetch(new Request("https://wonder.test/v1/storage/gallery/test.png", {
    headers: { Authorization: "Bearer " + token },
  }), bindings);
  assert.equal(download.status, 200);
  assert.equal(download.headers.get("content-type"), "image/png");
  assert.deepEqual([...new Uint8Array(await download.arrayBuffer())], [1, 2, 3, 4]);
  const remove = await worker.fetch(new Request("https://wonder.test/v1/storage/gallery/test.png", {
    method: "DELETE", headers: { Authorization: "Bearer " + token },
  }), bindings);
  assert.equal(remove.status, 200);
});

test("chat responses include CORS headers for the Wonder website", async () => {
  const response = await worker.fetch(new Request("https://wonder.test/v1/chat/completions", {
    method: "POST",
    headers: { ...headers, Origin: "https://wandabarangel-max.github.io" },
    body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env({ CORS_ORIGINS: "https://wandabarangel-max.github.io" }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), "https://wandabarangel-max.github.io");
});

test("storage responses include CORS headers for the Wonder website", async () => {
  const response = await worker.fetch(new Request("https://wonder.test/v1/storage?prefix=gallery/", {
    headers: { Authorization: "Bearer " + token, Origin: "https://wandabarangel-max.github.io" },
  }), env({ CORS_ORIGINS: "https://wandabarangel-max.github.io" }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), "https://wandabarangel-max.github.io");
});


test("legacy dashboard secret names are accepted as provider aliases", async () => {
  const response = await worker.fetch(new Request("https://wonder.test/v1/chat/completions", {
    method: "POST", headers, body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env({
    UNOROUTER_KEY: "legacy-openrouter-key",
    fetch: async (_url, init) => {
      assert.equal(init.headers.Authorization, "Bearer legacy-openrouter-key");
      return new Response(JSON.stringify({ id: "test", choices: [{ message: { role: "assistant", content: "Alias works" } }] }), {
        status: 200, headers: { "content-type": "application/json" }
      });
    }
  }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.provider, "openrouter");
  assert.equal(data.choices[0].message.content, "Alias works");
});

test("capitalized Supabase secret alias is accepted for storage", async () => {
  const bindings = env({ Supabase: "legacy-supabase-key", SUPABASE_SERVICE_ROLE_KEY: undefined });
  const response = await worker.fetch(new Request("https://wonder.test/v1/storage/gallery/alias.png", {
    method: "PUT", headers: { Authorization: "Bearer " + token, "Content-Type": "image/png" },
    body: new Uint8Array([1, 2, 3]),
  }), bindings);
  assert.equal(response.status, 201);
});

test("public website chat is served directly by the Worker without a browser token", async () => {
  const response = await worker.fetch(new Request("https://wonder.test/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Origin": "https://wandabarangel-max.github.io", "CF-Connecting-IP": "203.0.113.10" },
    body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env({ CORS_ORIGINS: "https://wandabarangel-max.github.io" }));
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.reply, "Hello from Wonder Cloud");
  assert.equal(data.provider, "workers-ai");
  assert.equal(response.headers.get("access-control-allow-origin"), "https://wandabarangel-max.github.io");
});

test("public website streaming uses the legacy Wonder delta event format", async () => {
  const ai = { run: async (_model, input) => new ReadableStream({ start(controller) {
    assert.equal(input.stream, true);
    controller.enqueue(new TextEncoder().encode('data: {"response":"Direct stream"}\n\n'));
    controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
    controller.close();
  }}) };
  const response = await worker.fetch(new Request("https://wonder.test/api/chat/stream", {
    method: "POST", headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.11" },
    body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env({ AI: ai }));
  const body = await response.text();
  assert.equal(response.status, 200);
  assert.match(body, /"type":"delta","text":"Direct stream"/);
  assert.match(body, /"type":"done"/);
});

test("public chat fails closed if the D1 rate-limit binding is unavailable", async () => {
  const bindings = env({ DB: undefined });
  const response = await worker.fetch(new Request("https://wonder.test/api/chat", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), bindings);
  assert.equal(response.status, 503);
});
