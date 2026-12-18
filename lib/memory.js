// Memory layer with one interface — retain / recall / reflect — mirroring
// Hindsight's three core operations.
//
// Two backends implement it:
//   1. Hindsight Cloud / self-hosted Hindsight (when HINDSIGHT_API_KEY is set)
//      POST {base}/v1/default/banks/{bank}/memories          -> retain
//      POST {base}/v1/default/banks/{bank}/memories/recall   -> recall
//      POST {base}/v1/default/banks/{bank}/reflect           -> reflect
//   2. Local fallback (default): file-backed store with keyword recall and
//      computed reflection, so the demo runs with zero keys.
//
// Every retain is written to the local store too, so the UI timeline and
// insight math stay instant; recall/reflect prefer Hindsight when configured
// and degrade gracefully to local on any error.
const fs = require("fs");
const path = require("path");

// Serverless filesystems (Vercel /var/task) are read-only except /tmp.
const DATA_FILE = process.env.VERCEL
  ? path.join("/tmp", "recallreach-memory.json")
  : path.join(__dirname, "..", "data", "memory.json");
const BANK = process.env.HINDSIGHT_BANK_ID || "recallreach";
const BASE = (process.env.HINDSIGHT_BASE_URL || "https://api.hindsight.vectorize.io").replace(/\/$/, "");
const KEY = process.env.HINDSIGHT_API_KEY || "";

let store = { prospects: [], interactions: [], memories: [] };
let hindsightHealthy = null; // null = untested
let hindsightError = null;

function load(seed) {
  try {
    store = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    if (!store.prospects || !store.prospects.length) throw new Error("empty");
  } catch {
    store = { prospects: seed.prospects, interactions: seed.interactions, memories: [] };
    seed.interactions.forEach((i) => store.memories.push(toMemory(i, seed.prospects)));
    save();
  }
  return store;
}
function save() {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
  } catch {
    // Read-only filesystem: keep serving from the in-memory store.
  }
}
function reset(seed) {
  store = { prospects: seed.prospects, interactions: seed.interactions, memories: [] };
  seed.interactions.forEach((i) => store.memories.push(toMemory(i, seed.prospects)));
  save();
  return store;
}
function prospectName(id) {
  const p = store.prospects.find((x) => x.id === id);
  return p ? `${p.name} (${p.segment}, ${p.city})` : id;
}
function toMemory(i, prospects) {
  const p = (prospects || store.prospects).find((x) => x.id === i.prospectId);
  const who = p ? `${p.name}, a ${p.segment} in ${p.city}` : i.prospectId;
  return {
    id: "m" + Math.random().toString(36).slice(2, 9),
    prospectId: i.prospectId,
    content:
      `${who}: ${i.type.toLowerCase()} using "${i.angle}" angle. ` +
      (i.message ? `Message: ${i.message} ` : "") +
      (i.reply ? `They replied: "${i.reply}" ` : "No reply. ") +
      (i.objection ? `Objection: ${i.objection}. ` : "") +
      `Outcome: ${i.outcome}.`,
    tags: [p ? p.segment : "", i.angle, i.outcome, i.objection].filter(Boolean),
    at: new Date().toISOString(),
  };
}

let bankEnsured = false;
async function ensureBank() {
  if (bankEnsured || !KEY) return;
  bankEnsured = true; // reads 404 on a missing bank; create it first (PUT)
  try {
    await fetch(`${BASE}/v1/default/banks/${BANK}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({ name: "RecallReach outreach memory" }),
      signal: AbortSignal.timeout(8000),
    });
  } catch { /* best effort; retain also auto-creates */ }
}
async function hindsight(pathSuffix, body) {
  await ensureBank();
  const res = await fetch(`${BASE}/v1/default/banks/${BANK}${pathSuffix}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Hindsight ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

// RETAIN — store one interaction as a memory.
async function retain(interaction) {
  const mem = toMemory(interaction);
  store.memories.push(mem);
  save();
  if (KEY) {
    try {
      await hindsight("/memories", {
        items: [{ content: mem.content, context: "outreach interaction", timestamp: mem.at, tags: mem.tags }],
      });
      hindsightHealthy = true; hindsightError = null;
    } catch (e) {
      hindsightHealthy = false; hindsightError = e.message;
      console.warn("Hindsight retain failed, kept local copy:", e.message);
    }
  }
  return mem;
}

// RECALL — retrieve memories relevant to a prospect / segment / angle.
async function recall(query, prospectId) {
  if (KEY) {
    try {
      const data = await hindsight("/memories/recall", { query, max_tokens: 1200 });
      hindsightHealthy = true; hindsightError = null;
      const items = data.results || data.memories || [];
      if (items.length) return items.map((r) => ({ content: r.text || r.content || JSON.stringify(r), source: "hindsight" }));
    } catch (e) {
      hindsightHealthy = false; hindsightError = e.message;
      console.warn("Hindsight recall failed, using local:", e.message);
    }
  }
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  return store.memories
    .map((m) => ({
      ...m,
      score:
        (prospectId && m.prospectId === prospectId ? 5 : 0) +
        words.reduce((s, w) => s + (m.content.toLowerCase().includes(w) ? 1 : 0), 0),
    }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((m) => ({ content: m.content, source: "local" }));
}

// REFLECT — form opinions: which angles win per segment, objection patterns.
// Local reflection computes this from structured outcomes; when Hindsight is
// configured we also ask it to reflect and attach its answer.
async function reflect() {
  const byAngle = {}, bySegmentAngle = {}, objections = {};
  for (const i of store.interactions) {
    const p = store.prospects.find((x) => x.id === i.prospectId);
    const seg = p ? p.segment : "Other";
    const positive = ["replied", "interested", "meeting", "won"].includes(i.outcome);
    byAngle[i.angle] = byAngle[i.angle] || { sent: 0, positive: 0 };
    byAngle[i.angle].sent++; if (positive) byAngle[i.angle].positive++;
    const k = `${seg}::${i.angle}`;
    bySegmentAngle[k] = bySegmentAngle[k] || { segment: seg, angle: i.angle, sent: 0, positive: 0 };
    bySegmentAngle[k].sent++; if (positive) bySegmentAngle[k].positive++;
    if (i.objection) objections[i.objection] = (objections[i.objection] || 0) + 1;
  }
  const rate = (o) => (o.sent ? Math.round((o.positive / o.sent) * 100) : 0);
  const angles = Object.entries(byAngle)
    .map(([angle, o]) => ({ angle, ...o, replyRate: rate(o) }))
    .sort((a, b) => b.replyRate - a.replyRate || b.sent - a.sent);
  const segments = {};
  for (const o of Object.values(bySegmentAngle)) {
    const row = { ...o, replyRate: rate(o) };
    if (!segments[o.segment] || row.replyRate > segments[o.segment].replyRate) segments[o.segment] = row;
  }
  const insights = {
    angles,
    winningAnglePerSegment: Object.values(segments),
    objections: Object.entries(objections).map(([objection, count]) => ({ objection, count })).sort((a, b) => b.count - a.count),
    totals: {
      prospects: store.prospects.length,
      interactions: store.interactions.length,
      memories: store.memories.length,
      positive: store.interactions.filter((i) => ["replied", "interested", "meeting", "won"].includes(i.outcome)).length,
    },
    hindsightReflection: null,
  };
  if (KEY) {
    try {
      const data = await hindsight("/reflect", {
        query: "Which outreach angles get replies for cafés, consultancies and interior studios, and what objections recur?",
        budget: "mid",
      });
      hindsightHealthy = true; hindsightError = null;
      insights.hindsightReflection = data.text || data.response || data.answer || null;
    } catch (e) {
      hindsightHealthy = false; hindsightError = e.message;
      console.warn("Hindsight reflect failed, local only:", e.message);
    }
  }
  return insights;
}

function status() {
  return {
    backend: KEY ? (hindsightHealthy === false ? "hindsight-degraded-local" : "hindsight") : "local-fallback",
    bank: BANK,
    hindsightError,
    llm: process.env.GROQ_API_KEY ? `groq:${process.env.GROQ_MODEL || "openai/gpt-oss-120b"}` : "template-fallback",
  };
}

module.exports = { load, save, reset, retain, recall, reflect, status, get store() { return store; }, prospectName };
