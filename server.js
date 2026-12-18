// RecallReach server — zero-dependency Node (http only), runs anywhere:
//   node server.js        -> http://localhost:3000
const http = require("http");
const fs = require("fs");
const path = require("path");
const seed = require("./lib/seed");
const memory = require("./lib/memory");
const { beforeDraft, afterDraft } = require("./lib/draft");

memory.load(seed);
const PORT = process.env.PORT || 3000;

function json(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}
function body(req) {
  return new Promise((resolve) => {
    let d = "";
    req.on("data", (c) => (d += c));
    req.on("end", () => { try { resolve(JSON.parse(d || "{}")); } catch { resolve({}); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const seg = url.pathname.split("/").filter(Boolean);
  try {
    if (url.pathname === "/" || url.pathname === "/index.html") {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(fs.readFileSync(path.join(__dirname, "public", "index.html")));
    }
    if (url.pathname === "/api/status") return json(res, 200, memory.status());
    if (url.pathname === "/api/prospects" && req.method === "GET")
      return json(res, 200, memory.store.prospects);
    if (url.pathname === "/api/insights") return json(res, 200, await memory.reflect());
    if (url.pathname === "/api/reset" && req.method === "POST") {
      memory.reset(seed);
      return json(res, 200, { ok: true });
    }
    // /api/prospects/:id[/draft|/interactions]
    if (seg[0] === "api" && seg[1] === "prospects" && seg[2]) {
      const p = memory.store.prospects.find((x) => x.id === seg[2]);
      if (!p) return json(res, 404, { error: "prospect not found" });
      const history = memory.store.interactions.filter((i) => i.prospectId === p.id);

      if (seg.length === 3 && req.method === "GET")
        return json(res, 200, { prospect: p, timeline: history });

      if (seg[3] === "draft" && req.method === "POST") {
        // RECALL this prospect + segment lessons, REFLECT for winning angle.
        const recalled = await memory.recall(`${p.name} ${p.segment} ${p.city} objections replies winning angle`, p.id);
        const insights = await memory.reflect();
        const win = insights.winningAnglePerSegment.find((w) => w.segment === p.segment);
        const after = await afterDraft(p, history, recalled, win ? win.angle : null);
        return json(res, 200, {
          before: beforeDraft(p),
          after: after.text,
          via: after.via,
          winningAngle: win || null,
          recalled,
          reasoning: [
            `Recalled ${recalled.length} memories about ${p.name} / ${p.segment}s`,
            win ? `Reflection: "${win.angle}" wins for ${p.segment}s (${win.replyRate}% positive, ${win.positive}/${win.sent})` : "No segment lesson yet",
            history.some((i) => i.objection) ? "Draft answers their last objection from memory" : "No prior objection to answer",
          ],
        });
      }

      if (seg[3] === "interactions" && req.method === "POST") {
        const b = await body(req);
        const interaction = {
          prospectId: p.id,
          day: b.day || "Today",
          type: b.type || "Follow-up sent",
          angle: b.angle || "seo-google",
          message: b.message || "",
          reply: b.reply || "",
          objection: b.objection || "",
          outcome: b.outcome || "no-reply",
        };
        memory.store.interactions.push(interaction);
        if (["interested", "meeting", "won"].includes(interaction.outcome)) p.stage = interaction.outcome === "won" ? "Won" : interaction.outcome === "meeting" ? "Meeting booked" : "Interested";
        else if (interaction.outcome === "replied") p.stage = "Replied";
        else if (interaction.outcome === "objection") p.stage = "Objection";
        memory.save();
        const mem = await memory.retain(interaction); // RETAIN into Hindsight/local
        return json(res, 201, { ok: true, memory: mem, insights: await memory.reflect() });
      }
    }
    return json(res, 404, { error: "not found" });
  } catch (e) {
    console.error(e);
    return json(res, 500, { error: e.message });
  }
});

server.listen(PORT, () => {
  const s = memory.status();
  console.log(`RecallReach running at http://localhost:${PORT}`);
  console.log(`Memory backend: ${s.backend} (bank: ${s.bank}) | LLM: ${s.llm}`);
});
