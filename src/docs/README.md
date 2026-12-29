# Hemisbrain

Hemisbrain is the YouMake dual-model router: two models cross-check each other, and one front door routes requests to the right YouMake tool (Poe bots, Perchance generators, youmake.ai, youmake.si, Sinfinite, The Dollz Realm, Retro AIrcade, and DroidShane music).

This repo holds the v1 tool map and the first version of the Hemisbrain Cloudflare Worker.

## v1 map

`map/hemisbrain-map-v1.json` is a deliberately thin tool map covering the core hubs and top Poe and Perchance categories only. It is a single file that both the Cloudflare Worker and a future MCP server read.

Each entry has:

- `id`: stable identifier
- `name`: display name
- `type`: one of hub, generator, bot, daw, game, music
- `url`: live URL (null if not yet confirmed, and listed in `missing_urls`)
- `when_to_use`: one short line describing when to route here
- `tags`: 3 to 5 keywords

## How the Worker routes

1. Model 1 (the picker, Gemini by default) gets the user's request and the map entries, and returns a pick as JSON: `{"id": "...", "reason": "..."}`.
2. The Worker checks that the picked `id` exists in the map. An unknown id counts as a failed round.
3. Model 2 (the verifier, Grok by default) gets the request, the map, and the pick, and returns `{"decision": "approve" | "reject", "reason": "..."}`.
4. On a reject, the reason is fed back to model 1 and it picks again.
5. After 3 failed rounds the Worker stops and returns `needs_human_review` with the full round history instead of guessing (Shane's three-step failure rule).

## Files

- `map/hemisbrain-map-v1.json`: the tool map
- `src/index.js`: Worker entry and HTTP endpoints
- `src/router.js`: the pick, verify, retry loop
- `test/worker.test.js`: tests with mocked model calls
- `wrangler.toml`: Worker config and model settings

## Setup

Requires Node.js 20 or newer.

```sh
npm install
npm test
```

### Model settings

Base URLs and model names are plain vars in `wrangler.toml`:

| Var | Default |
| --- | --- |
| `MODEL1_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai` (Gemini, OpenAI-compatible) |
| `MODEL1_MODEL` | `gemini-3.8-flash` |
| `MODEL2_BASE_URL` | `https://api.x.ai/v1` (xAI) |
| `MODEL2_MODEL` | `grok-4.3` |

API keys are Wrangler secrets and are never committed:

```sh
npx wrangler secret put MODEL1_API_KEY   # Gemini API key from Google AI Studio
npx wrangler secret put MODEL2_API_KEY   # xAI API key from console.x.ai
```

For local development, put the same two keys in a `.dev.vars` file (git-ignored):

```
MODEL1_API_KEY=...
MODEL2_API_KEY=...
```

### Run locally

```sh
npx wrangler dev
```

### Deploy

```sh
npx wrangler login
npx wrangler deploy
```

## Endpoints

### `GET /map`

Returns `map/hemisbrain-map-v1.json`.

### `POST /route`

Request:

```json
{ "request": "I want to make a song" }
```

Approved response:

```json
{
  "status": "approved",
  "tool": {
    "id": "sinfinite",
    "name": "Sinfinite",
    "type": "daw",
    "url": "https://perchance.org/sinfinite",
    "when_to_use": "Make music or create talking, lip-synced mascots and stop-motion animations."
  },
  "rounds_used": 1,
  "rounds": [
    {
      "round": 1,
      "pick": { "id": "sinfinite", "reason": "..." },
      "valid_id": true,
      "verdict": "approve",
      "verifier_reason": "..."
    }
  ]
}
```

After 3 failed rounds:

```json
{
  "status": "needs_human_review",
  "message": "Needs human review: no pick was approved after 3 rounds.",
  "tool": null,
  "rounds_used": 3,
  "rounds": [ ... ]
}
```

Each round's `verdict` is `approve`, `reject`, or `invalid` (the picker returned no usable id, or an id that is not in the map).

### `POST /v1/chat/completions`

OpenAI-compatible, so n8n, Flowise, Dify, and other chat clients can call it. The latest `user` message is the request. Streaming is not supported.

Request:

```json
{
  "model": "hemisbrain",
  "messages": [{ "role": "user", "content": "I want to make a song" }]
}
```

Response: a standard `chat.completion` object. The assistant message content is the chosen tool's name, URL, and `when_to_use`, one per line, or the "Needs human review" message. The full routing result, including round history, is in the extra `hemisbrain` field.

```json
{
  "id": "chatcmpl-...",
  "object": "chat.completion",
  "created": 1798570305,
  "model": "hemisbrain",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Sinfinite\nhttps://perchance.org/sinfinite\nMake music or create talking, lip-synced mascots and stop-motion animations."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0 },
  "hemisbrain": { "status": "approved", "tool": { ... }, "rounds_used": 1, "rounds": [ ... ] }
}
```

### Errors

Errors use the OpenAI shape `{ "error": { "message": "...", "type": "..." } }`: 400 for bad input, 404 for unknown paths, 405 for the wrong method, 500 when an API key secret is missing, and 502 when a model provider fails.

Created by Shane Kanode (DroidShane), YouMake AI.
