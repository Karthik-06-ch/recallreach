// Drafting: "before memory" = generic cold pitch (what a stateless agent sends
// every time). "After memory" = recalled history + reflected winning angle for
// the segment + objection handling. Uses Groq when GROQ_API_KEY is set,
// otherwise a deterministic template so the demo never breaks.

const ANGLE_LINES = {
  "seo-google": "people searching on Google mostly find listings and aggregators, not you — a proper website helps you show up higher on Google with your menu, photos and location in one place",
  "demo-first": "I made a demo website to show the style and quality — yours would be customised fully with your photos and branding",
  "intake-season": "college applications are opening up now, and students Google consultancies before they walk in — a website gives you an edge over other consultancies competing for the same students",
  "portfolio-verify": "clients discover you on Instagram, then Google you to verify — right now they land on directory competitors instead of your portfolio",
  "competitor-gap": "studios near you are ranking on Google for the same projects — a website with your portfolio helps you show up higher than them",
  "generic-features": "we build websites with galleries, forms and blogs",
  "price-led": "we have a limited-period offer on websites",
  "social-proof": "similar businesses nearby recently launched websites and saw more enquiries",
};
const OBJECTION_LINES = {
  price: "On cost — happy to share options once you see what's included; most clients start small and grow it.",
  "already-have-website": "Since your current site isn't renewed, I can rebuild it fresh on the same domain — no downtime, and it will actually rank on Google.",
  "already-have-something": "A form captures leads, but a website is what makes students find you on Google in the first place — the form can live inside it.",
  "referrals-enough": "Referrals close the deal, but referred clients still Google you before calling — a website makes sure that check builds trust instead of sending them to a competitor.",
  timing: "No rush at all — shall I check back next month when things are quieter?",
  "wrong-number": "Apologies for the disturbance — please ignore this message.",
};

function beforeDraft(p) {
  return `Hi, I'm Karthik. We build websites for ${p.segment.toLowerCase()}s with galleries, forms and blogs. ` +
    `A website is important for every business today. Please let me know if you are interested and I will share pricing.`;
}

function afterDraftTemplate(p, history, winningAngle) {
  const angle = winningAngle && ANGLE_LINES[winningAngle] ? winningAngle : "seo-google";
  const lastObjection = [...history].reverse().find((i) => i.objection);
  const lastReply = [...history].reverse().find((i) => i.reply);
  let opener = `Hi, following up for ${p.name} — I noticed ${p.hook}.`;
  if (lastReply) opener = `Hi, thanks for your reply last time ("${lastReply.reply.slice(0, 60)}…"). Picking up from there for ${p.name}:`;
  const body = `Here's why I'm writing again: ${ANGLE_LINES[angle]}.`;
  const objection = lastObjection && OBJECTION_LINES[lastObjection.objection]
    ? " " + OBJECTION_LINES[lastObjection.objection] : "";
  return `${opener} ${body}${objection} I can build one like this for ${p.name} — shall I share a quick demo?`;
}

async function afterDraft(p, history, recalled, winningAngle) {
  const fallback = afterDraftTemplate(p, history, winningAngle);
  if (!process.env.GROQ_API_KEY) return { text: fallback, via: "template" };
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        temperature: 0.6,
        messages: [
          { role: "system", content: "You draft short, human WhatsApp follow-ups for a website seller. Never mention price or 'free'. One demo link max (use https://example.com/demo as placeholder). Sound personal, not robotic. Under 90 words." },
          { role: "user", content: `Prospect: ${p.name}, ${p.segment}, ${p.city}. Hook: ${p.hook}. Winning angle for this segment: ${winningAngle}. Recalled memories:\n${recalled.map((r) => "- " + r.content).join("\n")}\nDraft the follow-up.` },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Groq ${res.status}`);
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content?.trim();
    return text ? { text, via: "groq" } : { text: fallback, via: "template" };
  } catch (e) {
    console.warn("Groq draft failed, template used:", e.message);
    return { text: fallback, via: "template" };
  }
}

module.exports = { beforeDraft, afterDraft, ANGLE_LINES };
