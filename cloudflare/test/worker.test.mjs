import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const token = "wonder-test-secret";
const headers = { Authorization: "Bearer " + token, "Content-Type": "application/json" };

function env(overrides = {}) {
  const objects = new Map();
  return {
    WONDER_CLOUD_TOKEN: token,
    DEFAULT_MODEL: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
    ALLOWED_MODELS: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
    AI: { run: async () => ({ response: "Hello from Wonder Cloud" }) },
    WONDER_FILES: {
      put: async (key, data, options) => {
        objects.set(key, { data: new Uint8Array(data), type: options.httpMetadata.contentType });
        return { httpEtag: "test-etag" };
      },
      get: async key => {
        const item = objects.get(key);
        if (!item) return null;
        return { body: new Response(item.data).body, size: item.data.length,
          httpMetadata: { contentType: item.type }, httpEtag: "test-etag" };
      },
      delete: async key => objects.delete(key),
    },
    DB: {
      prepare: () => ({
        bind: () => ({
          run: async () => ({ success: true }),
          all: async () => ({ results: [] }),
        }),
      }),
    },
    ...overrides,
  };
}

test("health endpoint reports configured cloud bindings", async () => {
  const response = await worker.fetch(new Request("https://wonder.test/health"), env());
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.llm, true);
  assert.equal(data.storage, true);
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

test("R2 storage writes and reads authenticated image objects", async () => {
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
});
