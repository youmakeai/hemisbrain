// Hemisbrain Cloudflare Worker: dual-model router over the v1 tool map.
// Endpoints:
//   GET  /map                  the v1 tool map
//   POST /route                { "request": "..." } -> routing result JSON
//   POST /v1/chat/completions  OpenAI-compatible wrapper around the same router

import map from "../map/hemisbrain-map-v1.json" with { type: "json" };
import { route, ModelError } from "./router.js";

const DEFAULTS = {
  MODEL1_BASE_URL: "https://generativelanguage.googleapis.com/v1beta/openai",
  MODEL1_MODEL: "gemini-3.8-flash",
  MODEL2_BASE_URL: "https://api.x.ai/v1",
  MODEL2_MODEL: "grok-4.3",
};

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS },
  });
}

function error(status, message, type = "invalid_request_error") {
  return json({ error: { message, type } }, status);
}

// Call an OpenAI-compatible /chat/completions endpoint and return the reply text.
async function chatCompletion(baseUrl, apiKey, model, messages) {
  const url = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages, temperature: 0 }),
    });
  } catch (e) {
    throw new ModelError(`Could not reach model ${model}: ${e.message}`, 502);
  }
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    throw new ModelError(`Model ${model} returned HTTP ${res.status}: ${detail}`, 502);
  }
  const data = await res.json().catch(() => null);
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map((p) => (typeof p === "string" ? p : p?.text ?? "")).join("");
  throw new ModelError(`Model ${model} returned no message content.`, 502);
}

function makeCaller(env) {
  return (which, messages) => {
    const baseUrl = env[`MODEL${which}_BASE_URL`] || DEFAULTS[`MODEL${which}_BASE_URL`];
    const model = env[`MODEL${which}_MODEL`] || DEFAULTS[`MODEL${which}_MODEL`];
    const apiKey = env[`MODEL${which}_API_KEY`];
    return chatCompletion(baseUrl, apiKey, model, messages);
  };
}

function missingKeys(env) {
  return ["MODEL1_API_KEY", "MODEL2_API_KEY"].filter((k) => !env[k]);
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

async function runRoute(requestText, env) {
  const missing = missingKeys(env);
  if (missing.length) {
    return { response: error(500, `Missing Worker secret(s): ${missing.join(", ")}`, "configuration_error") };
  }
  try {
    return { result: await route(requestText, map, makeCaller(env)) };
  } catch (e) {
    if (e instanceof ModelError) return { response: error(e.status ?? 502, e.message, "upstream_error") };
    throw e;
  }
}

// Text of the latest user message in an OpenAI-style messages array.
function lastUserText(messages) {
  if (!Array.isArray(messages)) return null;
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (!m || m.role !== "user") continue;
    if (typeof m.content === "string") return m.content;
    if (Array.isArray(m.content)) {
      return m.content.map((p) => (typeof p === "string" ? p : p?.type === "text" ? p.text ?? "" : "")).join("");
    }
  }
  return null;
}

function describe(result) {
  if (result.status === "approved") {
    const t = result.tool;
    return `${t.name}\n${t.url ?? "(no live URL yet)"}\n${t.when_to_use}`;
  }
  return result.message;
}

function chatCompletionResponse(result, model) {
  return {
    id: `chatcmpl-${crypto.randomUUID()}`,
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    model: model || "hemisbrain",
    choices: [
      {
        index: 0,
        message: { role: "assistant", content: describe(result) },
        finish_reason: "stop",
      },
    ],
    usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
    hemisbrain: result,
  };
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    if (path === "/" && request.method === "GET") {
      return json({
        name: "Hemisbrain",
        map_version: map.version,
        endpoints: ["GET /map", "POST /route", "POST /v1/chat/completions"],
      });
    }

    if (path === "/map" && request.method === "GET") return json(map);

    if (path === "/route" && request.method === "POST") {
      const body = await readJson(request);
      const text = typeof body?.request === "string" ? body.request.trim() : "";
      if (!text) return error(400, 'Send JSON with a non-empty "request" string.');
      const { result, response } = await runRoute(text, env);
      return response ?? json(result);
    }

    if (path === "/v1/chat/completions" && request.method === "POST") {
      const body = await readJson(request);
      if (!body || typeof body !== "object") return error(400, "Send a JSON body.");
      if (body.stream === true) return error(400, "Streaming is not supported. Omit \"stream\" or set it to false.");
      const text = (lastUserText(body.messages) ?? "").trim();
      if (!text) return error(400, 'Send "messages" with at least one user message.');
      const { result, response } = await runRoute(text, env);
      return response ?? json(chatCompletionResponse(result, typeof body.model === "string" ? body.model : null));
    }

    if (["/map", "/route", "/v1/chat/completions", "/"].includes(path)) {
      return error(405, `Method ${request.method} not allowed on ${path}.`);
    }
    return error(404, `No route for ${path}.`);
  },
};
