# Hemisbrain Generator Source Dump

## main.pjs (Lists panel)

```pjs
$meta
  title = Hemisbrain v1 Live Demo
  description = Dual-hemisphere AI flow with Left rules, Right creativity, Cross-Check, and Bridge output. Runs live with Perchance AI and falls back to pre-loaded scenarios.
  tags = hemisbrain, dual-model, ai, demo, youmake

generateText = {import:ai-text-plugin}
generateImage = {import:text-to-image-plugin}
```

## index.html (HTML panel)

```html
<style>
  body { text-align: left; margin: 0; }
  #hb-app {
    background: #0b0b10;
    color: #f3f4f6;
    font-family: system-ui, -apple-system, sans-serif;
    min-height: 100vh;
    padding: 24px 16px;
    box-sizing: border-box;
  }
  #hb-app * { box-sizing: border-box; }
  .hb-wrap { max-width: 720px; margin: 0 auto; }
  .hb-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 6px;
    flex-wrap: wrap;
  }
  .hb-title { margin: 0; font-size: 22px; letter-spacing: -0.2px; }
  .hb-sub { margin: 2px 0 0; font-size: 12px; color: #9ca3af; }
  .hb-badge {
    display: inline-block;
    font-size: 12px;
    font-weight: 600;
    padding: 5px 11px;
    border-radius: 999px;
    white-space: nowrap;
    border: 1px solid #3b3d5c;
    background: #1f2030;
    color: #a78bfa;
    text-decoration: none;
    transition: border-color 0.15s, background 0.15s;
  }
  .hb-badge:hover { border-color: #a78bfa; background: #272340; }
  .hb-badge.live {
    background: rgba(16, 185, 129, 0.12);
    border-color: rgba(52, 211, 153, 0.45);
    color: #6ee7b7;
  }
  .hb-badge.demo {
    background: rgba(245, 158, 11, 0.12);
    border-color: rgba(245, 158, 11, 0.45);
    color: #fcd34d;
  }
  .hb-badge.demo:hover { border-color: #fcd34d; }
  .hb-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0 0 10px;
  }
  .hb-action-btn {
    display: inline-block;
    padding: 8px 14px;
    border-radius: 10px;
    border: 1px solid #2e3048;
    background: #171826;
    color: #e5e7eb;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    transition: border-color 0.15s, background 0.15s;
  }
  button.hb-action-btn { cursor: pointer; font-family: inherit; }
  button.hb-action-btn:hover { border-color: #7c3aed; background: #1e1a33; }
  button.hb-action-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  #hb-image-ctn {
    margin: 0 0 12px;
    padding: 12px 14px;
    border-radius: 12px;
    background: #141521;
    border: 1px solid #22243a;
  }
  .hb-img-warn { font-size: 13px; line-height: 1.5; color: #fcd34d; }
  .hb-img-warn a { color: #a78bfa; text-decoration: none; }
  .hb-img-warn a:hover { text-decoration: underline; }
  .hb-footer {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 16px;
    margin-top: 10px;
    padding-top: 12px;
    border-top: 1px solid #22243a;
    font-size: 12px;
  }
  .hb-footer a { color: #a78bfa; text-decoration: none; }
  .hb-footer a:hover { text-decoration: underline; }
  .hb-status {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 20px;
    margin: 0 0 16px;
    font-size: 12px;
    color: #9ca3af;
  }
  .hb-spinner {
    display: inline-block;
    width: 13px;
    height: 13px;
    border: 2px solid #3b3d5c;
    border-top-color: #a78bfa;
    border-radius: 50%;
    animation: hb-spin 0.75s linear infinite;
    flex: none;
  }
  @keyframes hb-spin { to { transform: rotate(360deg); } }
  #hb-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .hb-chip {
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid #2e3048;
    background: #171826;
    color: #e5e7eb;
    font-size: 13px;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
  }
  .hb-chip:hover { border-color: #7c3aed; background: #1e1a33; }
  .hb-row { display: flex; gap: 8px; margin-bottom: 18px; }
  #hb-input {
    flex: 1;
    min-width: 0;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid #2c2e43;
    background: #141521;
    color: #fff;
    font-size: 14px;
    font-family: inherit;
  }
  #hb-input:focus { outline: none; border-color: #7c3aed; }
  #hb-run-btn {
    padding: 10px 18px;
    border-radius: 10px;
    border: none;
    background: #7c3aed;
    color: #fff;
    font-weight: 600;
    font-size: 14px;
    cursor: pointer;
    flex: none;
    font-family: inherit;
  }
  #hb-run-btn:disabled { opacity: 0.55; cursor: not-allowed; }
  #hb-log { display: flex; flex-direction: column; gap: 10px; }
  .hb-card {
    padding: 12px 14px;
    border-radius: 12px;
    background: #141521;
    border-left: 4px solid #38bdf8;
    border-top: 1px solid #22243a;
    border-right: 1px solid #22243a;
    border-bottom: 1px solid #22243a;
  }
  .hb-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 4px;
  }
  .hb-card-title {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: #9ca3af;
  }
  .hb-card-role { font-size: 11px; color: #6b7280; }
  .hb-card-body {
    white-space: pre-wrap;
    line-height: 1.5;
    font-size: 14px;
    color: #f3f4f6;
  }
  .hb-card-body.pending { color: #9ca3af; font-style: italic; display: flex; align-items: center; gap: 8px; }
  .hb-foot {
    margin-top: 18px;
    font-size: 11px;
    color: #6b7280;
    line-height: 1.5;
  }
  @media (max-width: 480px) {
    #hb-app { padding: 16px 12px; }
    .hb-title { font-size: 19px; }
    .hb-row { flex-wrap: wrap; }
    #hb-run-btn { width: 100%; }
  }
</style>

<div id="hb-app">
  <div class="hb-wrap">
    <div class="hb-head">
      <div>
        <h2 class="hb-title">Hemisbrain</h2>
        <p class="hb-sub">Left rules &middot; Right creativity &middot; Cross-Check &middot; Bridge</p>
      </div>
      <a id="hb-badge" class="hb-badge demo" href="https://perchance.org/hemisbrain" target="_blank" rel="noopener">Demo Fallback &middot; Live &#8599;</a>
    </div>
    <p id="hb-status" class="hb-status">Ready &mdash; type a prompt or tap an example.</p>

    <div id="hb-chips"></div>

    <div class="hb-row">
      <input id="hb-input" placeholder="Describe what you want to make or fix..." />
      <button id="hb-run-btn" type="button">Run</button>
    </div>

    <div id="hb-log"></div>

    <div class="hb-actions">
      <button id="hb-logo-btn" class="hb-action-btn" type="button">Logo Creator</button>
      <button id="hb-image-btn" class="hb-action-btn" type="button">Image Creation</button>
    </div>
    <div id="hb-image-ctn" hidden></div>

    <p class="hb-foot">Run builds four live AI passes: Left Hemisphere (rules &amp; structure), Right Hemisphere (creative ideas), Cross-Check (conflicts &amp; blind spots), and Bridge Output (the finished answer). No API keys are needed. If AI is unavailable, times out, or errors, the closest pre-loaded scenario appears automatically as Demo Fallback; clicking an example loads it instantly.</p>
    <div class="hb-footer">
      <a href="https://perchance.org/" target="_blank" rel="noopener">Perchance</a>
      <a href="https://youmake.ai/" target="_blank" rel="noopener">YouMake AI</a>
      <a href="https://youmake.si/" target="_blank" rel="noopener">YouMake SI</a>
      <a href="https://perchance.org/sinfinite" target="_blank" rel="noopener">Sinfinite</a>
      <a href="https://perchance.org/dollz-realm" target="_blank" rel="noopener">The Dollz Realm</a>
      <a href="https://youmake.ai/games/" target="_blank" rel="noopener">Retro AIrcade</a>
      <a href="https://open.spotify.com/artist/62P0PtjqQStlYZIOFr9r1v" target="_blank" rel="noopener">DroidShane Music</a>
      <a href="https://perchance.org/you-make-ai-art" target="_blank" rel="noopener">You Make AI Art</a>
      <a href="https://perchance.org/you-make-ai-story" target="_blank" rel="noopener">You Make AI Story</a>
    </div>
  </div>
</div>

<script>
const hbData = [
  {
    id: "bot-card",
    label: "Bot card thumbnail",
    tags: ["card", "art", "image", "thumbnail", "bot", "poe"],
    keywords: ["design", "square", "1:1", "dark", "reword", "prompt", "visual", "logo", "cover", "draw", "picture", "title"],
    prompt: "Design a 1:1 dark-mode bot card for Reword-Prompt",
    left: "Left check: Lock 1:1 square, dark high contrast, lower-third white sans-serif title, safe margins, Play-safe, zero signs or stray words.",
    right: "Right draft: Intertwining crimson and silver light ribbons weaving through a dark glass labyrinth with soft mirror reflections.",
    challenge: "Round 2 sync: Confirmed zero clutter in the lower third so 'Reword-Prompt' reads clean even shrunk on mobile.",
    bridge: "Final spec: 1:1 dark glass labyrinth with crimson/silver light ribbons, clear bottom margin, bold white title 'Reword-Prompt', Play-safe."
  },
  {
    id: "song-hook",
    label: "Southern rap chorus",
    tags: ["song", "music", "lyrics", "rap", "chorus", "hook", "daw"],
    keywords: ["write", "bars", "verse", "beat", "southern", "resilience", "rain", "district", "sinfinite", "melody", "rhythm", "clean"],
    prompt: "Write a punchy DistroKid-clean Southern hook about resilience",
    left: "Left check: Sentence case only, zero commas, zero tags or brackets, zero trailing punctuation, tight 4-line cadence.",
    right: "Right draft: Cold-feeling resilience theme with tin-roof rain imagery and gritty backbone payoff.",
    challenge: "Round 2 sync: Trimmed filler syllables on line 3 so the bar locks cleanly around 88 to 92 BPM.",
    bridge: "Hard times gave me that cold feeling\nCold as ice but still I am so resilient\nHeavy rain beating down on a tin roof\nEvery scar that I carry is my own proof"
  },
  {
    id: "app-fix",
    label: "Play Store rejection",
    tags: ["play", "google", "app", "paywall", "ad", "fix", "review"],
    keywords: ["android", "store", "rejection", "rejected", "policy", "affiliate", "checkout", "appeal", "login", "sign in", "external", "billing"],
    prompt: "Fix reviewer mistaking an external AD card for an app paywall",
    left: "Left check: Reviewers stop at any pricing wall without free test access. Third-party web checkouts trigger policy flags.",
    right: "Right draft: Keep affiliate cards live on the web version, hide them in the Android Play build so the core free app stands clean.",
    challenge: "Round 2 sync: Zero cost fix beats buying a $10/mo third-party test login. Keep a blunt explanation note ready in Sign in details.",
    bridge: "Action plan: 1) Wait on active specialist appeal. 2) If rejected again, hide external [AD] cards in Android build only and resubmit."
  }
];

const hbSteps = [
  { title: "Left Hemisphere (Rules & Structure)", role: "Logic & constraints", color: "#38bdf8" },
  { title: "Right Hemisphere (Creative Pass)", role: "Ideas, tone & visuals", color: "#c084fc" },
  { title: "Cross-Check", role: "Blind spots & conflicts", color: "#f59e0b" },
  { title: "Bridge Output (Agreed)", role: "Finished answer", color: "#34d399" }
];

const HB_STEP_TIMEOUT = 45000;
const HB_TOTAL_TIMEOUT = 120000;
const HB_IMAGE_TIMEOUT = 60000;

const hbBadgeEl = document.getElementById("hb-badge");
const hbStatusEl = document.getElementById("hb-status");
const hbChipsCtn = document.getElementById("hb-chips");
const hbInputEl = document.getElementById("hb-input");
const hbRunBtn = document.getElementById("hb-run-btn");
const hbLogCtn = document.getElementById("hb-log");
const hbImageCtn = document.getElementById("hb-image-ctn");
const hbImageBtns = [document.getElementById("hb-logo-btn"), document.getElementById("hb-image-btn")];

let hbBusy = false;
let hbImageBusy = false;
let hbRunId = 0;

function hbMatch(query) {
  const q = (query || "").toLowerCase().trim();
  if (!q) return hbData[0];
  const tokens = q.split(/[^a-z0-9]+/).filter(t => t.length > 1);
  let best = hbData[0], bestScore = -1;
  for (const s of hbData) {
    let score = 0;
    const allTerms = [...s.tags, ...(s.keywords || [])];
    for (const t of s.tags) if (q.includes(t)) score += 2;
    for (const t of allTerms) {
      for (const tok of tokens) {
        if (t === tok) score += 3;
        else if (t.startsWith(tok) || tok.startsWith(t)) score += 1;
      }
    }
    if (s.label.toLowerCase().includes(q) || s.prompt.toLowerCase().includes(q)) score += 3;
    const haystack = (s.label + " " + s.prompt + " " + s.left + " " + s.right + " " + s.challenge + " " + s.bridge).toLowerCase();
    for (const tok of tokens) if (haystack.includes(tok)) score += 1;
    if (score > bestScore) { bestScore = score; best = s; }
  }
  return best;
}

hbData.forEach(s => {
  const b = document.createElement("button");
  b.className = "hb-chip";
  b.type = "button";
  b.textContent = s.label;
  b.onclick = () => {
    hbInputEl.value = s.prompt;
    if (hbBusy) return;
    hbShowDemo(s, "Pre-loaded example loaded instantly.");
  };
  hbChipsCtn.appendChild(b);
});

function hbSetBadge(mode) {
  hbBadgeEl.textContent = mode === "live" ? "Live AI" : "Demo Fallback \u00b7 Live \u2197";
  hbBadgeEl.className = "hb-badge " + (mode === "live" ? "live" : "demo");
}

function hbSetStatus(text, showSpinner) {
  hbStatusEl.innerHTML = "";
  if (showSpinner) {
    const sp = document.createElement("span");
    sp.className = "hb-spinner";
    hbStatusEl.appendChild(sp);
  }
  hbStatusEl.appendChild(document.createTextNode(text));
}

function hbMakeCard(stepIndex, body, pending) {
  const step = hbSteps[stepIndex];
  const card = document.createElement("div");
  card.className = "hb-card";
  card.style.borderLeftColor = step.color;

  const head = document.createElement("div");
  head.className = "hb-card-head";
  const title = document.createElement("div");
  title.className = "hb-card-title";
  title.textContent = step.title;
  const role = document.createElement("div");
  role.className = "hb-card-role";
  role.textContent = step.role;
  head.appendChild(title);
  head.appendChild(role);

  const bodyEl = document.createElement("div");
  bodyEl.className = "hb-card-body" + (pending ? " pending" : "");
  if (pending) {
    const sp = document.createElement("span");
    sp.className = "hb-spinner";
    bodyEl.appendChild(sp);
    bodyEl.appendChild(document.createTextNode("Working on this pass..."));
  } else {
    bodyEl.textContent = body;
  }

  card.appendChild(head);
  card.appendChild(bodyEl);
  hbLogCtn.appendChild(card);
  return bodyEl;
}

function hbShowDemo(scenario, note) {
  hbSetBadge("demo");
  hbSetStatus(note || "Demo Fallback: using the closest pre-loaded scenario.", false);
  hbLogCtn.innerHTML = "";
  [scenario.left, scenario.right, scenario.challenge, scenario.bridge].forEach((text, i) => hbMakeCard(i, text, false));
}

function hbClean(text) {
  if (typeof text !== "string") text = text == null ? "" : String(text);
  return text.trim().replace(/^```(?:text|markdown)?\s*/i, "").replace(/\s*```$/, "").trim();
}

// Run one AI pass with a per-step and overall timeout.
async function hbAiStep(prompt, deadline, runId) {
  if (hbRunId !== runId) throw new Error("cancelled");
  if (typeof root === "undefined" || typeof root.generateText !== "function") {
    throw new Error("AI plugin unavailable");
  }
  const remaining = deadline - Date.now();
  if (remaining <= 0) throw new Error("AI timed out");
  const limit = Math.min(HB_STEP_TIMEOUT, remaining);
  let timer;
  try {
    const reply = await Promise.race([
      Promise.resolve(root.generateText(prompt)),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("AI timed out")), limit);
      })
    ]);
    const text = hbClean(reply);
    if (!text) throw new Error("AI returned an empty response");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

function hbPrompts(request) {
  const req = request.trim();
  const context = "Hemisbrain dual-hemisphere workflow.\nUser request:\n" + req;
  return [
    "You are the Left Hemisphere of Hemisbrain. You handle logic, rules, constraints, and clean structure.\n" +
    "Identify the exact objective, hard constraints, format rules, and any platform or policy pitfalls. Give a tight, practical checklist. " +
    "Do not brainstorm creative ideas and do not write the finished answer.\n\n" + context,

    "You are the Right Hemisphere of Hemisbrain. You handle creative ideas, tone, rhythm, and visuals.\n" +
    "Generate bold, evocative raw material suited to the request: imagery, mood, phrasing options, cadence, or visual directions. " +
    "Do not police rules and do not write the finished answer.\n\n" + context,

    "You are the Cross-Check pass of Hemisbrain. You spot blind spots and conflicts between the Left Hemisphere and the Right Hemisphere.\n" +
    "Read both passes below, name the specific clashes, gaps, or risks, and state how to resolve them. Be concise and concrete.\n\n" +
    "LEFT HEMISPHERE:\n{LEFT}\n\nRIGHT HEMISPHERE:\n{RIGHT}\n\n" + context,

    "You are the Bridge Output pass of Hemisbrain. Blend the Left Hemisphere's rules with the Right Hemisphere's creativity, " +
    "resolving every Cross-Check conflict, into ONE finished, clean answer the user can use directly.\n" +
    "Output only the finished answer: no headings, no commentary, no analysis.\n\n" +
    "LEFT HEMISPHERE:\n{LEFT}\n\nRIGHT HEMISPHERE:\n{RIGHT}\n\nCROSS-CHECK:\n{CROSS}\n\n" + context
  ];
}

async function hbRun() {
  if (hbBusy) return;
  const request = hbInputEl.value.trim();
  if (!request) {
    hbInputEl.focus();
    return;
  }
  const runId = ++hbRunId;
  hbBusy = true;
  hbRunBtn.disabled = true;
  hbRunBtn.textContent = "Running...";
  hbSetBadge("live");
  hbSetStatus("Live AI: starting Left Hemisphere...", true);
  hbLogCtn.innerHTML = "";
  const bodies = hbSteps.map((_, i) => hbMakeCard(i, "", true));

  const fallback = (reason) => {
    if (hbRunId !== runId) return;
    hbShowDemo(hbMatch(request), "Demo Fallback: " + reason + " Showing the closest pre-loaded scenario.");
  };

  try {
    const deadline = Date.now() + HB_TOTAL_TIMEOUT;
    const templates = hbPrompts(request);
    const outputs = [];
    const names = ["Left Hemisphere", "Right Hemisphere", "Cross-Check", "Bridge Output"];
    for (let i = 0; i < 4; i++) {
      hbSetStatus("Live AI: " + names[i] + " (pass " + (i + 1) + " of 4)...", true);
      let prompt = templates[i];
      if (i === 2) prompt = prompt.replace("{LEFT}", outputs[0]).replace("{RIGHT}", outputs[1]);
      if (i === 3) prompt = prompt.replace("{LEFT}", outputs[0]).replace("{RIGHT}", outputs[1]).replace("{CROSS}", outputs[2]);
      const result = await hbAiStep(prompt, deadline, runId);
      if (hbRunId !== runId) return;
      outputs.push(result);
      bodies[i].className = "hb-card-body";
      bodies[i].textContent = result;
    }
    hbSetBadge("live");
    hbSetStatus("Live AI: all 4 passes completed.", false);
  } catch (e) {
    if (hbRunId !== runId) return;
    const msg = e && e.message ? e.message : String(e);
    fallback(msg === "cancelled" ? "Run cancelled." : msg.replace(/\.?$/, "."));
  } finally {
    if (hbRunId === runId) {
      hbBusy = false;
      hbRunBtn.disabled = false;
      hbRunBtn.textContent = "Run";
    }
  }
}

document.getElementById("hb-run-btn").onclick = hbRun;
hbInputEl.addEventListener("keydown", e => { if (e.key === "Enter") hbRun(); });

function hbBridgeText() {
  const bodies = hbLogCtn.querySelectorAll(".hb-card-body");
  if (bodies.length === 4 && !bodies[3].classList.contains("pending")) return bodies[3].textContent.trim();
  return "";
}

function hbShowImageError() {
  hbImageCtn.innerHTML = "";
  const warn = document.createElement("div");
  warn.className = "hb-img-warn";
  warn.appendChild(document.createTextNode("Unable to generate here, try Perchance gen for a free draft version. "));
  const link = document.createElement("a");
  link.href = "https://perchance.org/hemisbrain";
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Open Perchance \u2197";
  warn.appendChild(link);
  hbImageCtn.appendChild(warn);
}

async function hbGenerateImage(kind) {
  if (hbBusy || hbImageBusy) return;
  const source = hbBridgeText() || hbInputEl.value.trim();
  if (!source) { hbInputEl.focus(); return; }
  const isLogo = kind === "logo";
  const prompt = isLogo
    ? "Clean minimal centered vector logo inspired by: " + source +
      "\nFlat shapes, balanced negative space, one bold focal mark, crisp edges, plain light background, no text or letters."
    : "Crisp finished illustration scene of: " + source +
      "\nClean composition, polished lighting, sharp detail, cohesive color palette, no text or watermarks.";

  hbImageBusy = true;
  hbImageBtns.forEach(b => { b.disabled = true; });
  hbImageCtn.hidden = false;
  hbImageCtn.innerHTML = "";
  const loading = document.createElement("div");
  loading.className = "hb-card-body pending";
  const sp = document.createElement("span");
  sp.className = "hb-spinner";
  loading.appendChild(sp);
  loading.appendChild(document.createTextNode(isLogo ? "Creating logo..." : "Creating image..."));
  hbImageCtn.appendChild(loading);

  let timer;
  try {
    if (typeof root === "undefined" || typeof root.generateImage !== "function") {
      throw new Error("AI image plugin unavailable");
    }
    const result = await Promise.race([
      Promise.resolve(root.generateImage(prompt, { resolution: isLogo ? "512x512" : "768x768" })),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("timed out")), HB_IMAGE_TIMEOUT);
      })
    ]);
    const dataUrl = typeof result === "string" ? result : result && result.dataUrl;
    if (!dataUrl) throw new Error("no image returned");
    hbImageCtn.innerHTML = "";
    const title = document.createElement("div");
    title.className = "hb-card-title";
    title.textContent = isLogo ? "Logo Creator" : "Image Creation";
    const img = document.createElement("img");
    img.src = dataUrl;
    img.alt = isLogo ? "Generated logo" : "Generated image";
    img.style.cssText = "display:block;max-width:100%;height:auto;margin-top:8px;border-radius:10px;border:1px solid #22243a;";
    hbImageCtn.appendChild(title);
    hbImageCtn.appendChild(img);
  } catch (e) {
    hbShowImageError();
  } finally {
    clearTimeout(timer);
    hbImageBusy = false;
    hbImageBtns.forEach(b => { b.disabled = false; });
  }
}

document.getElementById("hb-logo-btn").onclick = () => hbGenerateImage("logo");
document.getElementById("hb-image-btn").onclick = () => hbGenerateImage("scene");
</script>
```

## src/ file tree

```text
src/CURRENT_TASK.md
src/docs/README.md
src/docs/debrief.md
src/docs/dump.md
src/docs/gitignore.txt
src/docs/howto_debrief.txt
src/docs/map/hemisbrain-map-v1.json
src/docs/package-lock.json
src/docs/package.json
src/docs/src/index.js
src/docs/src/router.js
src/docs/test/worker.test.js
src/docs/wrangler.toml
src/gh-repo.json
src/gh-root.json
src/gh-search.json
src/hemisbrain-map-v1.json
src/hemisbrain.zip
src/router.js
src/shots/hemisbrain-desktop.png
src/shots/hemisbrain-mobile.png
```
