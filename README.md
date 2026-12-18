# RecallReach — Outbound Prospecting Agent That Learns

**HackWithHyderabad 4.0** · Theme: AI agents that learn using Hindsight memory

> Every sales rep forgets. RecallReach remembers every prospect interaction —
> what angle was sent, what objection came back, what actually worked for which
> business type — and drafts follow-ups that get smarter with every reply.

## Problem
Small agencies and freelancers doing outbound outreach repeat the same generic
pitch to everyone. They forget who objected to price, who already has a
website, and which angle got replies from cafés vs consultancies. Stateless
AI drafters make this worse: every draft starts from zero, so the same
mistakes repeat forever and reply rates stay flat.

## Solution
RecallReach is a prospecting agent with **persistent memory**. For each
prospect it retains every interaction, recalls the relevant history before
drafting, and reflects across all prospects to learn winning angles per
segment and recurring objection patterns. The UI shows the learning curve
live: a stateless "before memory" draft next to the memory-powered draft.

Demo story: Interaction 1 is a generic pitch (0% replies in seed data).
After retaining objections (price, already-have-website, referrals-enough)
and outcomes, the agent learns *seo-google* wins for cafés, *intake-season*
wins for consultancies, *portfolio-verify / competitor-gap* wins for interior
studios — and drafts personalised follow-ups that answer each prospect's
last objection.

## How Hindsight memory is used
One interface (`lib/memory.js`) maps 1:1 to Hindsight's core operations:

| Hindsight op | RecallReach use | Endpoint |
|---|---|---|
| **Retain** | Every sent message, reply, objection and outcome is retained as a tagged memory (segment, angle, outcome, objection) | `POST /v1/default/banks/{bank}/memories` |
| **Recall** | Before drafting, recall this prospect's history + segment lessons | `POST /v1/default/banks/{bank}/memories/recall` |
| **Reflect** | Form opinions: winning angle per segment, objection patterns, reply-rate by angle | `POST /v1/default/banks/{bank}/reflect` |

Bank id: `recallreach` (env `HINDSIGHT_BANK_ID`). With `HINDSIGHT_API_KEY`
set, retain/recall/reflect hit Hindsight Cloud; the header badge shows
`memory: hindsight`. Without a key (or if the API errors) an identical-interface
local file store takes over and the badge shows `local-fallback` /
`hindsight-degraded-local` — the demo never breaks. Drafting uses Groq
(`openai/gpt-oss-120b`) when `GROQ_API_KEY` is set, template fallback otherwise.

## Architecture
```
public/index.html   Single-page UI (no build step): prospects, memory
                    timeline, before/after draft compare, learned panel,
                    add-interaction form, recalled-memories inspector
server.js           Zero-dependency Node HTTP server + REST API
lib/memory.js       retain/recall/reflect — Hindsight Cloud + local fallback
lib/draft.js        Before-memory vs after-memory drafting (Groq/template)
lib/seed.js         10 fictional prospects, 15 past interactions
data/memory.json    Local memory store (gitignored, auto-seeded)
```
API: `GET /api/status` · `GET /api/prospects` · `GET /api/prospects/:id` ·
`POST /api/prospects/:id/draft` · `POST /api/prospects/:id/interactions` ·
`GET /api/insights` · `POST /api/reset`

## Run it
```bash
node server.js          # http://localhost:3000 — zero install, zero keys needed
```
Optional env (see `.env.example`): `HINDSIGHT_API_KEY`, `HINDSIGHT_BASE_URL`,
`HINDSIGHT_BANK_ID`, `GROQ_API_KEY`, `GROQ_MODEL`, `PORT`.
Deploy: any Node host (Render/Railway/Vercel) — start command `node server.js`.

## Demo walkthrough (60–90 seconds)
1. **(0:00)** "Stateless agents send the same pitch forever. RecallReach learns."
   Point at the learned panel: generic-features 0% replies, seo-google 100%.
2. **(0:20)** Click **Blue Door Café** — timeline shows generic pitch ignored,
   SEO angle got a reply with a price objection.
3. **(0:35)** Hit **Draft follow-up** — left: generic stateless draft;
   right: memory draft quoting their reply, using the winning café angle,
   answering the price objection. Show recalled memories panel.
4. **(0:55)** Add a new interaction live (e.g. Mint & Marble replies
   "Send demo" to seo-google) → **Retain memory** → stats and angle
   reply-rates update instantly.
5. **(1:15)** Regenerate that prospect's draft — visibly smarter.
   "Every interaction makes the next message better. That's Hindsight."

## Judging criteria mapping
- **Innovation (30%)** — outreach agent whose core loop is learning, not
  sending; before/after draft contrast makes learning visible.
- **Hindsight memory (25%)** — retain/recall/reflect all used in the live
  loop, with recalled memories and reflection shown in the UI.
- **Technical (20%)** — zero-dependency Node, graceful degradation
  (Hindsight→local, Groq→template), clean REST API, seeded demo.
- **UX (15%)** — one screen: prospects, timeline, draft compare, learned
  panel; backend badge always shows which memory is active.
- **Impact (10%)** — built from a real outreach workflow; any freelancer,
  agency or SMB sales team can use it tomorrow.

## Team
- Name / role / GitHub: _TODO_
- Team name: _TODO_

Seed data is fictionalised — no real businesses or contact details.
