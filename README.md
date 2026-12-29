# Hemisbrain

Hemisbrain Stack builds one answer in four sequential passes:

1. **Left Hemisphere**: logic, rules, constraints, and clean structure.
2. **Right Hemisphere**: creative ideas, tone, rhythm, and visuals.
3. **Cross-Check**: finds blind spots and conflicts between the Left and Right passes.
4. **Bridge Output**: blends both sides into one finished answer.

The current build runs live first, using Perchance's built-in `ai-text-plugin`. Each pass has a 45-second timeout, and the whole run has a 120-second timeout. If the AI fails, returns empty output, times out, or is unavailable, the page automatically shows the closest of three pre-loaded demo scenarios: Bot card thumbnail, Southern rap chorus, and Play Store rejection. Clicking an example loads that scenario instantly. The status badge shows **Live AI** or **Demo Fallback**. No API keys are needed.

- Perchance (live AI with demo fallback): https://perchance.org/hemisbrain
- GitHub Pages showcase: https://youmakeai.github.io/hemisbrain/

The GitHub Pages showcase serves the same interface. Perchance's AI plugin is not available there, so running a request on GitHub Pages uses the demo fallback.

## Documentation

- [`src/docs/debrief.md`](src/docs/debrief.md): how the current build works, its data flow, and design decisions.
- [`BLUEPRINT.md`](BLUEPRINT.md): the original v1 stack blueprint, including the 3-round stop. It describes the earlier demo-only version.
- [`deck/hemisbrain-deck-v1.json`](deck/hemisbrain-deck-v1.json): the v1 scenario deck. The current interface has these three scenarios embedded in it.

## Screenshots

![Hemisbrain desktop screenshot](src/shots/hemisbrain-desktop.png)

## Repository structure

```text
hemisbrain/
├── README.md
├── BLUEPRINT.md                     original v1 stack blueprint
├── main.pjs                         Perchance Lists panel: $meta and ai-text-plugin import
├── index.html                       current four-pass app, as exported from Perchance
├── docs/
│   ├── index.html                   GitHub Pages copy of the current app
│   └── hemisbrain-deck-v1.json      retained copy of the v1 scenario deck
├── deck/
│   └── hemisbrain-deck-v1.json
├── map/
│   └── hemisbrain-map-v1.json       19-entry tool map used by the parked Worker
├── src/
│   ├── CURRENT_TASK.md              notes on the latest Perchance update
│   ├── hemisbrain-map-v1.json       copy of the tool map from the Perchance export
│   ├── index.js                     parked link-router Worker entry point
│   ├── router.js                    parked Worker's pick/verify router, comment-free
│   ├── shots/
│   │   ├── hemisbrain-desktop.png
│   │   └── hemisbrain-mobile.png
│   ├── docs/
│   │   ├── debrief.md
│   │   ├── dump.md                  source dump of main.pjs and index.html
│   │   ├── howto_debrief.txt        rules for debrief files and code comments
│   │   └── ...                      earlier repository snapshot included in the export
│   ├── gh-repo.json                 public GitHub metadata from the export
│   ├── gh-root.json
│   ├── gh-search.json
│   └── hemisbrain.zip               archived earlier repository snapshot
├── test/
│   └── worker.test.js               parked link-router Worker tests
├── wrangler.toml
├── package.json
├── package-lock.json
└── .gitignore
```

To view the GitHub Pages showcase locally:

```sh
python3 -m http.server 8000 --directory docs
```

Then open http://localhost:8000/.

## Parked side piece: link-router Worker

This earlier Cloudflare Worker is parked. It is not the Hemisbrain Stack and is not deployed.

The Worker reads `map/hemisbrain-map-v1.json`. Model 1 (Gemini by default) picks a tool from the map, the Worker checks that the picked id exists, and model 2 (Grok by default) approves or rejects the pick. A rejection sends the reason back to model 1. After 3 failed rounds it returns `needs_human_review` with the round history. It exposes `GET /map`, `POST /route`, and an OpenAI-compatible `POST /v1/chat/completions`. Model base URLs and names are set in `wrangler.toml`, and the API keys are Wrangler secrets (`MODEL1_API_KEY`, `MODEL2_API_KEY`).

Files: [`src/index.js`](src/index.js), [`src/router.js`](src/router.js), `map/hemisbrain-map-v1.json`, `test/worker.test.js`, `wrangler.toml`, `package.json`, and `package-lock.json`. The four-pass app does not load these files. Tests: `npm install && npm test` (Node.js 20 or newer).

Created by Shane Kanode (DroidShane), YouMake AI.
