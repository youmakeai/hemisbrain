# Hemisbrain Perchance: Live-first + Demo-fallback hybrid + debrief

## User request (verbatim requirements)
- Upgrade Perchance generator `hemisbrain` into a Live-first + Demo-fallback hybrid.
- Valid Perchance syntax: `$meta` block at top of Lists panel, proper indentation, HTML/JS in HTML panel only.
- Import Perchance's built-in `ai-text-plugin` in the Lists panel.
- On Run: live 4 sequential `root.generateText` calls with distinct role prompts:
  1. Left Hemisphere (logic, rules, constraints, clean structure)
  2. Right Hemisphere (creative ideas, tone, rhythm, visuals)
  3. Cross-Check (spot blind spots and conflicts between Left and Right)
  4. Bridge Output (blend both into one finished, clean answer)
- Keep the 3 pre-loaded scenario chips (bot card thumbnail, Southern rap chorus, Play Store fix) as instant clickable examples.
- Automatically fall back to closest pre-loaded demo scenario if ai-text-plugin fails, times out, or is unavailable.
- Status badge at top: "Live AI" or "Demo Fallback" for last run.
- Dark-mode UI, responsive, no inline errors.
- Context: user is building a blueprint, JSON scenario deck, and GitHub Pages showcase in youmakeai/hemisbrain based on this Perchance version.
- Follow-up: attached `howto_debrief.txt` protocol and requested debrief wrap up + clean tree structure of Lists/HTML setup (imports, functions, UI sections, live vs fallback flow).

## Done
- Inspected original index.html (3 hardcoded demo scenarios) and GitHub repo youmakeai/hemisbrain (Cloudflare Worker dual-model router + 19-entry v1 map).
- Vendored GitHub `map/hemisbrain-map-v1.json` and `src/router.js` into `src/` as reference source (not loaded by the page).
- Rewrote `main.pjs` with `$meta` + `generateText = {import:ai-text-plugin}`.
- Rewrote `index.html` with dark responsive UI, 3 instant chips, 4 sequential role-prompt AI passes, per-step + total timeouts, stale-run guard, matching demo fallback, and Live AI / Demo Fallback badge.
- Following `howto_debrief.txt`: stripped all explanatory comments from `src/router.js`, migrated intent into `debrief.md`, wrote debrief.md with the 4 mandatory headings (9608 bytes < 30720), no line numbers, 21 verified symbol anchors, updated on-page `.hb-foot` tutorial to match.
- Verified in live preview: plugin loads, live 4-call path with distinct prompts + prior outputs, chip instant demo, error/timeout fallback with closest scenario, desktop + mobile snapshots clean, no console/perchance errors.

## Pending
- None.
