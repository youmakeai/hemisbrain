// Hemisbrain core loop: model 1 picks a tool from the map, model 2 verifies the pick.
// A rejected pick goes back to model 1 with the verifier's reason. After 3 failed
// rounds the router stops and asks for human review instead of guessing.

export const MAX_ROUNDS = 3;

export class ModelError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ModelError";
    this.status = status;
  }
}

// Pull the first JSON object out of a model reply (tolerates code fences and stray text).
export function parseJsonObject(text) {
  if (typeof text !== "string") return null;
  const cleaned = text.replace(/```(?:json)?/gi, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const value = JSON.parse(cleaned.slice(start, end + 1));
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function compactMap(map) {
  return map.entries.map(({ id, name, type, url, when_to_use, tags }) => ({
    id,
    name,
    type,
    url,
    when_to_use,
    tags,
  }));
}

export function buildPickerMessages(request, map, feedback) {
  const system = [
    "You are model 1, the picker in Hemisbrain, a dual-model router for Shane Kanode's YouMake tools.",
    "Read the user's request and choose the single map entry that best matches it.",
    'Reply with JSON only, in this shape: {"id": "<entry id from the map>", "reason": "<one short sentence>"}',
    "Use an id exactly as it appears in the map. Do not invent ids.",
  ].join("\n");
  let user = `User request:\n${request}\n\nMap entries:\n${JSON.stringify(compactMap(map), null, 1)}`;
  if (feedback && feedback.length) {
    user += "\n\nEarlier picks were rejected. Take this feedback into account and pick again:";
    for (const f of feedback) user += `\n- Round ${f.round}: picked "${f.pick ?? "nothing valid"}". Rejected because: ${f.reason}`;
  }
  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

export function buildVerifierMessages(request, map, pick, entry) {
  const system = [
    "You are model 2, the verifier in Hemisbrain, a dual-model router for Shane Kanode's YouMake tools.",
    "Check whether the picker's chosen tool is the right match for the user's request.",
    'Reply with JSON only, in this shape: {"decision": "approve" | "reject", "reason": "<one short sentence>"}',
    "Approve only if the chosen tool fits the request. If you reject, say what is wrong so the picker can choose better.",
  ].join("\n");
  const user = [
    `User request:\n${request}`,
    `Picker's choice:\n${JSON.stringify({ id: entry.id, name: entry.name, type: entry.type, when_to_use: entry.when_to_use, picker_reason: pick.reason })}`,
    `Map entries:\n${JSON.stringify(compactMap(map), null, 1)}`,
  ].join("\n\n");
  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

function readDecision(obj) {
  if (!obj) return null;
  const raw = obj.decision ?? obj.verdict;
  if (typeof raw === "string") {
    const d = raw.trim().toLowerCase();
    if (d === "approve" || d === "approved") return "approve";
    if (d === "reject" || d === "rejected") return "reject";
  }
  if (typeof obj.approved === "boolean") return obj.approved ? "approve" : "reject";
  return null;
}

/**
 * Run the pick/verify loop.
 * callModel(which, messages) must return the model's reply text; which is 1 (picker) or 2 (verifier).
 */
export async function route(request, map, callModel) {
  const rounds = [];
  const feedback = [];

  for (let n = 1; n <= MAX_ROUNDS; n++) {
    const pickText = await callModel(1, buildPickerMessages(request, map, feedback));
    const pickObj = parseJsonObject(pickText);
    const pickId = pickObj && typeof pickObj.id === "string" ? pickObj.id.trim() : null;
    const pickReason = pickObj && typeof pickObj.reason === "string" ? pickObj.reason : null;
    const entry = pickId ? map.entries.find((e) => e.id === pickId) : undefined;

    const record = {
      round: n,
      pick: { id: pickId, reason: pickReason },
      valid_id: Boolean(entry),
      verdict: null,
      verifier_reason: null,
    };

    let reason;
    if (!entry) {
      reason = pickId
        ? `Picked id "${pickId}" is not in the map.`
        : "Picker did not return a valid JSON pick with an id.";
      record.verdict = "invalid";
      record.verifier_reason = reason;
    } else {
      const verifyText = await callModel(2, buildVerifierMessages(request, map, { id: pickId, reason: pickReason }, entry));
      const verdictObj = parseJsonObject(verifyText);
      const decision = readDecision(verdictObj);
      const verifierReason = verdictObj && typeof verdictObj.reason === "string" ? verdictObj.reason : null;

      if (decision === "approve") {
        record.verdict = "approve";
        record.verifier_reason = verifierReason;
        rounds.push(record);
        return {
          status: "approved",
          tool: { id: entry.id, name: entry.name, type: entry.type, url: entry.url, when_to_use: entry.when_to_use },
          rounds_used: n,
          rounds,
        };
      }
      record.verdict = decision === "reject" ? "reject" : "invalid";
      reason =
        decision === "reject"
          ? verifierReason || "Verifier rejected the pick without a reason."
          : "Verifier did not return a valid JSON decision.";
      record.verifier_reason = reason;
    }

    rounds.push(record);
    feedback.push({ round: n, pick: pickId, reason });
  }

  return {
    status: "needs_human_review",
    message: `Needs human review: no pick was approved after ${MAX_ROUNDS} rounds.`,
    tool: null,
    rounds_used: MAX_ROUNDS,
    rounds,
  };
}
