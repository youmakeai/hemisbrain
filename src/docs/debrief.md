# Hemisbrain Debrief

## System Overview & Data Flow

User-facing behavior (source of truth for the on-page tutorial): type any request and press Run to get four sequential AI passes — Left Hemisphere (logic, rules, constraints, clean structure), Right Hemisphere (creative ideas, tone, rhythm, visuals), Cross-Check (blind spots and conflicts between the two), and Bridge Output (one finished, clean answer). A status badge at the top reads "Live AI" when all four passes succeeded or "Demo Fallback" when a pre-loaded scenario is shown. Clicking one of the three example chips loads that scenario instantly without an AI call. If `ai-text-plugin` fails, returns empty output, times out, or is unavailable, the generator automatically renders the closest pre-loaded scenario and badges the run "Demo Fallback". No API keys are required.

```text
hemisbrain/
├── main.pjs  (Lists panel — Perchance syntax only)
│   ├── $meta
│   │   ├── title = Hemisbrain v1 Live Demo
│   │   ├── description
│   │   └── tags
│   └── generateText = {import:ai-text-plugin}
│
├── index.html  (HTML panel — all markup, styles, and JS)
│   ├── <style>
│   │   ├── body text-align reset
│   │   ├── #hb-app, .hb-wrap, .hb-head, .hb-title, .hb-sub
│   │   ├── #hb-badge (.live / .demo)
│   │   ├── #hb-status, .hb-spinner, @keyframes hb-spin
│   │   ├── #hb-chips, .hb-chip, .hb-row, #hb-input, #hb-run-btn
│   │   ├── #hb-log, .hb-card, .hb-card-head, .hb-card-title,
│   │   │   .hb-card-role, .hb-card-body (.pending)
│   │   ├── .hb-foot
│   │   └── @media (max-width: 480px)
│   ├── DOM sections
│   │   ├── #hb-app > .hb-wrap
│   │   │   ├── .hb-head (title + #hb-badge)
│   │   │   ├── #hb-status (badge explanation / animated spinner)
│   │   │   ├── #hb-chips (3 instant example buttons)
│   │   │   ├── .hb-row (#hb-input + #hb-run-btn)
│   │   │   ├── #hb-log (four card slots)
│   │   │   └── .hb-foot (on-page tutorial)
│   └── <script>
│       ├── data
│       │   ├── hbData (3 scenarios: bot-card, song-hook, app-fix;
│       │   │   each with tags, keywords, prompt, left, right,
│       │   │   challenge, bridge)
│       │   ├── hbSteps (4 card labels, roles, border colors)
│       │   └── HB_STEP_TIMEOUT, HB_TOTAL_TIMEOUT
│       ├── state
│       │   ├── hbBadgeEl, hbStatusEl, hbChipsCtn, hbInputEl,
│       │   │   hbRunBtn, hbLogCtn
│       │   └── hbBusy, hbRunId
│       ├── matching & rendering
│       │   ├── hbMatch(query)
│       │   ├── hbSetBadge(mode)
│       │   ├── hbSetStatus(text, showSpinner)
│       │   ├── hbMakeCard(stepIndex, body, pending)
│       │   └── hbShowDemo(scenario, note)
│       ├── live AI flow
│       │   ├── hbClean(text)
│       │   ├── hbAiStep(prompt, deadline, runId)
│       │   ├── hbPrompts(request)
│       │   └── hbRun()
│       └── bindings
│           ├── chip onclick -> hbShowDemo(s, ...)
│           ├── #hb-run-btn onclick -> hbRun()
│           └── #hb-input keydown Enter -> hbRun()
│
└── src/  (shipped with the generator; JS here is not loaded by the live page)
    ├── hemisbrain-map-v1.json  (19-entry v1 tool map)
    ├── router.js  (vendored pick/verify/retry loop, comment-free)
    ├── CURRENT_TASK.md
    ├── gh-repo.json, gh-root.json, gh-search.json, hemisbrain.zip
    ├── shots/  (desktop + mobile captures)
    └── docs/  (GitHub blueprint reference from youmakeai/hemisbrain)
        ├── debrief.md  (this debrief, shipped copy)
        ├── dump.md  (verbatim main.pjs + index.html source dump)
        ├── README.md, gitignore.txt, howto_debrief.txt
        ├── package.json, package-lock.json, wrangler.toml
        ├── src/  (index.js, router.js)
        ├── map/  (hemisbrain-map-v1.json)
        └── test/ (worker.test.js)
```

Live vs fallback flow:

```text
Run / Enter
   -> hbRun()
      -> guard hbBusy, read hbInputEl.value, increment hbRunId
      -> badge "Live AI", spinner status, 4 pending cards via hbMakeCard()
      -> hbPrompts(request) builds 4 role prompts (steps 3 and 4 embed
         prior outputs from steps 1..3)
      -> loop 4x: hbAiStep(prompt, deadline, runId)
         -> checks root.generateText is a function
         -> Promise.race([root.generateText(prompt), timeout])
         -> hbClean(reply); reject if empty
         -> writes result into card body via textContent
      -> success: badge "Live AI", status "all 4 passes completed"
      -> any throw / timeout / missing plugin: fallback()
         -> hbMatch(request) picks closest of the 3 scenarios
         -> hbShowDemo() replaces the 4 cards, badge "Demo Fallback",
            status names the reason
      -> finally: re-enable hbRunBtn, clear hbBusy
```

Chip click flow: `hbInputEl.value = s.prompt` -> `hbShowDemo(s, ...)` directly, with "Demo Fallback" badge and instant render (bypasses AI entirely).

## Architectural Decisions & Origin

- Origin: this generator ports the dual-hemisphere concept from `youmakeai/hemisbrain` (Cloudflare Worker with a 19-entry v1 tool map and a Gemini-picker / Grok-verifier 3-round loop) into a Perchance-native four-pass content workflow. `src/hemisbrain-map-v1.json` and `src/router.js` are verbatim vendor copies kept as reference for the user's GitHub blueprint; the live page does not import or execute them.
- Perchance syntax boundary: `main.pjs -> $meta` and `main.pjs -> generateText` hold metadata and the single `ai-text-plugin` import; all UI, CSS, and JS live in `index.html` as requested.
- Live-first with deterministic fallback: `index.html -> hbRun()` uses `root.generateText` through `index.html -> hbAiStep()` so zero API keys or user-supplied secrets are needed. Four distinct role prompts in `index.html -> hbPrompts()` keep each pass scoped, with static role instructions first and append-only prior outputs before the varying request to stay prefix-cache-friendly.
- Bounded latency and cancellation: `HB_STEP_TIMEOUT` (45s per pass) and `HB_TOTAL_TIMEOUT` (120s total) cap a stalled AI call; `hbRunId` in `index.html -> hbRun()` and `index.html -> hbAiStep()` discards stale completions.
- Safe rendering: `index.html -> hbMakeCard()` writes model and scenario text with `textContent` rather than `innerHTML`, so raw AI output cannot break markup; `index.html -> hbSetStatus()` builds its spinner and text with DOM nodes.
- Close matching without a model: `index.html -> hbMatch()` scores tags, keywords, label, prompt, and body text with token and substring matches, guaranteeing one of the three scenarios even for unrelated input.
- Comment-strip migration (RULE 5): explanatory comments removed from `src/router.js` documented the intent preserved here:
  - `src/router.js -> route()` — model 1 picks a tool from the map, model 2 verifies it; a rejected pick goes back to model 1 with the verifier's reason; after `MAX_ROUNDS` failed rounds (3) the router stops and returns `needs_human_review` rather than guessing. `callModel(which, messages)` must return reply text, with `which` 1 for picker and 2 for verifier. That logic exists as the vendored reference for the GitHub blueprint.
  - `src/router.js -> parseJsonObject()` — extracts the first JSON object from a model reply while tolerating code fences and stray surrounding text.
  - `src/router.js -> ModelError` — carries an HTTP status for upstream model failures.

## Rejected Alternatives (Do Not Repeat)

- Keyless static demo only (the prior `index.html` before this upgrade): hardcoded three scenarios with `setTimeout` delays and no live calls. Replaced because the generator must run the four-pass flow live first.
- Loading `src/router.js` and `src/hemisbrain-map-v1.json` as ES modules in the live page: reverted because the user requires HTML/JS in the HTML panel only, and unsaved `src/` modules depend on a service worker in some in-app browsers.
- Calling Gemini and xAI directly from client code with user-entered API keys, or proxying through the Cloudflare Worker from GitHub: not used because the generator must work out of the box with zero keys and no external endpoints.
- Hardcoded per-chip responses with separate code paths from typed prompts: avoided; `index.html -> hbShowDemo()` is the single demo renderer shared by chips and fallback.

## Fragile Areas & Next Handoff

- `index.html -> hbAiStep()` depends on `root.generateText` from `main.pjs -> generateText`. If the plugin fails to load or the provider is rate-limited, the fallback path handles it, but the reason string shown in `#hb-status` comes straight from the thrown error message; keep it short and lowercase.
- `HB_STEP_TIMEOUT` and `HB_TOTAL_TIMEOUT` in `index.html` are tuned for typical Perchance AI latency; if the user's blueprint adds longer Bridge Output responses, raise `HB_STEP_TIMEOUT` before raising `HB_TOTAL_TIMEOUT`.
- `index.html -> hbPrompts()` embeds prior pass text into steps 3 and 4; very long Left or Right replies could inflate the prompt. `index.html -> hbClean()` only strips fenced code blocks, not trailing headings.
- Scenario deck anchor: `index.html -> hbData` holds the three scenarios (bot-card, song-hook, app-fix). If the user's JSON scenario deck in the GitHub repo changes, mirror its fields here so `index.html -> hbMatch()` and `index.html -> hbShowDemo()` stay aligned.
- `src/router.js` must stay free of explanatory comments under the `howto_debrief` protocol; migrate any future comment intent here with a `filename.js -> functionOrObjectName()` anchor and no line numbers.
- `debrief.md` must stay under 30720 bytes; when adding notes past that cap, move older resolved dumps verbatim into `debrief_archive.md` without editing them.
- Per RULE 6, update `.hb-foot` in `index.html` whenever user-facing behavior described here changes.
