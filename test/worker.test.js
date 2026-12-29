import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { route } from "../src/router.js";
import map from "../map/hemisbrain-map-v1.json" with { type: "json" };

// Mock model caller: picker and verifier replies are served in order.
function mockModels({ picks, verdicts }) {
  const calls = { 1: [], 2: [] };
  const queues = { 1: [...picks], 2: [...verdicts] };
  const call = async (which, messages) => {
    calls[which].push(messages);
    const next = queues[which].shift();
    if (next === undefined) throw new Error(`Unexpected call to model ${which}`);
    return next;
  };
  return { call, calls };
}

const pick = (id, reason = "fits") => JSON.stringify({ id, reason });
const verdict = (decision, reason = "ok") => JSON.stringify({ decision, reason });

test("approves on round 1", async () => {
  const m = mockModels({ picks: [pick("sinfinite")], verdicts: [verdict("approve", "music request")] });
  const r = await route("make a song", map, m.call);
  assert.equal(r.status, "approved");
  assert.equal(r.rounds_used, 1);
  assert.equal(r.tool.id, "sinfinite");
  assert.equal(r.tool.url, "https://perchance.org/sinfinite");
  assert.ok(r.tool.when_to_use);
  assert.equal(r.rounds.length, 1);
  assert.equal(m.calls[1].length, 1);
  assert.equal(m.calls[2].length, 1);
});

test("approves on round 2 after a reject, with the reason fed back to the picker", async () => {
  const m = mockModels({
    picks: [pick("poe-art"), pick("perchance-art")],
    verdicts: [verdict("reject", "User asked for Perchance, not Poe."), verdict("approve")],
  });
  const r = await route("polish my art prompt on perchance", map, m.call);
  assert.equal(r.status, "approved");
  assert.equal(r.rounds_used, 2);
  assert.equal(r.tool.id, "perchance-art");
  assert.deepEqual(r.rounds.map((x) => x.verdict), ["reject", "approve"]);
  const secondPickPrompt = m.calls[1][1].map((x) => x.content).join("\n");
  assert.match(secondPickPrompt, /User asked for Perchance, not Poe\./);
});

test("stops after 3 rejects and asks for human review", async () => {
  const m = mockModels({
    picks: [pick("poe-chat"), pick("poe-writing"), pick("perchance-story")],
    verdicts: [verdict("reject", "no 1"), verdict("reject", "no 2"), verdict("reject", "no 3")],
  });
  const r = await route("something unclear", map, m.call);
  assert.equal(r.status, "needs_human_review");
  assert.equal(r.tool, null);
  assert.equal(r.rounds_used, 3);
  assert.equal(r.rounds.length, 3);
  assert.match(r.message, /Needs human review/);
  assert.equal(m.calls[1].length, 3);
  assert.equal(m.calls[2].length, 3);
});

test("a picked id that is not in the map counts as a failed round and skips the verifier", async () => {
  const m = mockModels({
    picks: [pick("not-a-real-tool"), pick("retro-aircade")],
    verdicts: [verdict("approve")],
  });
  const r = await route("play retro games", map, m.call);
  assert.equal(r.status, "approved");
  assert.equal(r.rounds_used, 2);
  assert.equal(r.rounds[0].verdict, "invalid");
  assert.equal(r.rounds[0].valid_id, false);
  assert.equal(m.calls[2].length, 1);
});

// ---- HTTP endpoints, with global fetch mocked for the model providers ----

function withMockFetch(handler, fn) {
  const original = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    seen.push({ url: String(url), auth: init.headers.Authorization, model: body.model });
    return new Response(JSON.stringify({ choices: [{ message: { content: handler(String(url), body) } }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
  return Promise.resolve(fn(seen)).finally(() => {
    globalThis.fetch = original;
  });
}

const env = { MODEL1_API_KEY: "test-gemini-key", MODEL2_API_KEY: "test-xai-key" };
const post = (path, body) =>
  new Request(`https://hemisbrain.example${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

test("GET /map returns the v1 map", async () => {
  const res = await worker.fetch(new Request("https://hemisbrain.example/map"), env);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.entries.length, map.entries.length);
});

test("POST /route uses Gemini as picker and Grok as verifier by default", async () => {
  await withMockFetch(
    (url) => (url.includes("googleapis") ? pick("dollz-realm") : verdict("approve")),
    async (seen) => {
      const res = await worker.fetch(post("/route", { request: "make a pixel doll" }), env);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.status, "approved");
      assert.equal(body.tool.id, "dollz-realm");
      assert.equal(seen[0].url, "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");
      assert.equal(seen[0].model, "gemini-3.8-flash");
      assert.equal(seen[0].auth, "Bearer test-gemini-key");
      assert.equal(seen[1].url, "https://api.x.ai/v1/chat/completions");
      assert.equal(seen[1].model, "grok-4.3");
      assert.equal(seen[1].auth, "Bearer test-xai-key");
    },
  );
});

test("POST /v1/chat/completions returns the chosen tool as the assistant message", async () => {
  await withMockFetch(
    (url) => (url.includes("googleapis") ? pick("droidshane-music") : verdict("approve")),
    async () => {
      const res = await worker.fetch(
        post("/v1/chat/completions", {
          model: "hemisbrain",
          messages: [
            { role: "system", content: "route this" },
            { role: "user", content: "where can I hear DroidShane songs" },
          ],
        }),
        env,
      );
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.object, "chat.completion");
      assert.equal(body.choices[0].message.role, "assistant");
      const content = body.choices[0].message.content;
      assert.match(content, /DroidShane on Spotify/);
      assert.match(content, /open\.spotify\.com/);
      assert.equal(body.hemisbrain.status, "approved");
    },
  );
});

test("POST /v1/chat/completions reports needs human review after 3 rejects", async () => {
  await withMockFetch(
    (url) => (url.includes("googleapis") ? pick("poe-chat") : verdict("reject", "does not fit")),
    async () => {
      const res = await worker.fetch(
        post("/v1/chat/completions", { messages: [{ role: "user", content: "???" }] }),
        env,
      );
      const body = await res.json();
      assert.match(body.choices[0].message.content, /Needs human review/);
      assert.equal(body.hemisbrain.rounds.length, 3);
    },
  );
});

test("bad input and missing secrets return clear errors", async () => {
  let res = await worker.fetch(post("/route", {}), env);
  assert.equal(res.status, 400);
  res = await worker.fetch(post("/v1/chat/completions", { messages: [] }), env);
  assert.equal(res.status, 400);
  res = await worker.fetch(post("/route", { request: "hi" }), {});
  assert.equal(res.status, 500);
  assert.match((await res.json()).error.message, /MODEL1_API_KEY/);
  res = await worker.fetch(new Request("https://hemisbrain.example/nope"), env);
  assert.equal(res.status, 404);
});
