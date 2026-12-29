# Hemisbrain

Hemisbrain Stack is one AI brain made of two halves that work on the same job. The left half handles logic, rules, structure, and formatting. The right half handles ideas, tone, and creative work such as lyrics and visuals. They cross-check each other's blind spots. When both agree, a bridge step blends their work into one final answer. If they still disagree after 3 rounds, the stack stops and asks the human (Shane's three-strike rule). It is the back-and-forth between Gemini and Grok that Shane does by hand, written down so it can run on its own.

## v1 demo

The v1 demo is a FakeAI demo: it plays back a pre-loaded scenario deck and uses no API keys. Each scenario runs in four steps: left pass, right pass, cross-check, and bridge output.

- Live demo on Perchance: https://perchance.org/hemisbrain
- GitHub Pages showcase: https://youmakeai.github.io/hemisbrain/

The showcase loads the same deck, plays a chosen scenario step by step in the same style as the Perchance demo, and can also step through it one card at a time.

## Blueprint and deck

- [`BLUEPRINT.md`](BLUEPRINT.md): the Hemisbrain Stack blueprint. Roles and rules for LEFT, RIGHT, the cross-check, and BRIDGE, the 3-round stop, the data flow, and how the deck maps to it.
- [`deck/hemisbrain-deck-v1.json`](deck/hemisbrain-deck-v1.json): the v1 scenario deck, taken from the Perchance demo. 3 scenarios: Bot card thumbnail, Southern rap chorus, and Play Store rejection.
- [`docs/`](docs/): the static showcase page (`docs/index.html`) and its copy of the deck (`docs/hemisbrain-deck-v1.json`).

Each scenario in the deck has `id`, `title`, `tags`, `prompt`, `left`, `right`, `cross_check`, `bridge`, and `agreement`.

To view the showcase locally:

```sh
python3 -m http.server 8000 --directory docs
```

Then open http://localhost:8000/.

## Experimental: tool router (parked)

This repo also holds an earlier experiment: a Cloudflare Worker that acts as a tool router. It is parked and is not the Hemisbrain Stack.

The Worker reads a thin tool map, `map/hemisbrain-map-v1.json`. Model 1 (Gemini by default) picks a tool from the map, the Worker checks that the picked id exists, and model 2 (Grok by default) approves or rejects the pick. A rejection sends the reason back to model 1. After 3 failed rounds it returns `needs_human_review` with the round history. It exposes `GET /map`, `POST /route`, and an OpenAI-compatible `POST /v1/chat/completions`. Model base URLs and names are set in `wrangler.toml`, and the API keys are Wrangler secrets (`MODEL1_API_KEY`, `MODEL2_API_KEY`). It is not deployed.

Files: `map/hemisbrain-map-v1.json`, `src/index.js`, `src/router.js`, `test/worker.test.js`, `wrangler.toml`. Tests: `npm install && npm test` (Node.js 20 or newer).

Created by Shane Kanode (DroidShane), YouMake AI.
