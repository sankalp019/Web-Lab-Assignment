import test from "node:test";
import assert from "node:assert/strict";
import handler from "./api/chat.mjs";

const request = (body, method = "POST") => new Request("https://example.test/api/chat", {
  method,
  ...(method === "POST" ? { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } } : {})
});

test("rejects non-POST requests", async () => {
  const response = await handler.fetch(request(null, "GET"));
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("Allow"), "POST");
});

test("rejects missing, blank and oversized messages", async () => {
  for (const body of [{}, { message: "   " }, { message: "x".repeat(501) }]) {
    assert.equal((await handler.fetch(request(body))).status, 400);
  }
  const oversized = new Request("https://example.test/api/chat", { method: "POST", body: "x".repeat(5000) });
  assert.equal((await handler.fetch(oversized)).status, 400);
});

test("returns a safe unavailable response when not configured", async () => {
  const previous = process.env.ENABLE_AI_CHAT;
  try {
    process.env.ENABLE_AI_CHAT = "false";
    assert.equal((await handler.fetch(request({ message: "Study tips?" }))).status, 503);
  } finally {
    if (previous === undefined) delete process.env.ENABLE_AI_CHAT;
    else process.env.ENABLE_AI_CHAT = previous;
  }
});

test("handles a simulated provider reply and failure without exposing details", async () => {
  const previous = { ...process.env };
  const originalFetch = globalThis.fetch;
  try {
    process.env.ENABLE_AI_CHAT = "true";
    process.env.ANTHROPIC_API_KEY = "test-only";
    process.env.ANTHROPIC_MODEL = "test-model";
    globalThis.fetch = async (_url, options) => {
      assert.equal(JSON.parse(options.body).max_tokens, 180);
      return Response.json({ content: [{ type: "text", text: "Start small." }] });
    };
    const success = await handler.fetch(request({ message: "Study tips?" }));
    assert.deepEqual(await success.json(), { reply: "Start small." });
    globalThis.fetch = async () => new Response("private provider detail", { status: 500 });
    const failure = await handler.fetch(request({ message: "Study tips?" }));
    assert.equal(failure.status, 502);
    assert.deepEqual(await failure.json(), { error: "Helper unavailable." });
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of ["ENABLE_AI_CHAT", "ANTHROPIC_API_KEY", "ANTHROPIC_MODEL"]) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});
