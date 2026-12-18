# RecallReach — Submission Pack (copy-paste ready)

Deadline: **19 Dec 2026, 11:59 PM IST** · One submission per team

## Project title
RecallReach — Outbound Prospecting Agent That Learns

## Tagline
The outreach agent that remembers every reply, objection and winning angle — and gets smarter with every message.

## Short description (≤ 280 chars)
RecallReach is an AI prospecting agent with Hindsight persistent memory. It retains every prospect interaction, recalls history before drafting, and reflects to learn which pitch angles win per segment — so follow-ups improve over time instead of repeating generic pitches.

## Long description
Small agencies and freelancers doing outbound outreach repeat the same generic pitch to everyone. They forget who objected to price, who already has a website, and which angle earned replies from cafés versus consultancies. Stateless AI drafters make it worse: every draft starts from zero.

RecallReach fixes this with a learning loop built on Hindsight memory. Every interaction — message angle sent, reply received, objection raised, outcome — is **retained** as a tagged memory. Before drafting a follow-up, the agent **recalls** that prospect's history plus segment lessons. Across all prospects it **reflects** to form opinions: in our demo data, "generic-features" pitches earned 0% replies while an SEO/Google angle earned 100% from cafés, an intake-season angle won with education consultancies, and a portfolio-verification angle won with interior studios.

The one-screen UI makes learning visible: prospect list, per-prospect memory timeline, a "what the agent has learned" panel (winning angle per segment, reply rate by angle, objection patterns), a before-memory vs after-memory draft comparison, and a recalled-memories inspector. Adding a new interaction retains it instantly and the next draft visibly improves. Drafting runs on Groq with a template fallback; memory runs on Hindsight Cloud with an identical-interface local fallback, and the UI always labels which backend is active.

## Problem statement addressed
AI agents that learn using Hindsight (Vectorize memory system) — persistent memory and learning from past interactions, demonstrated in a real outbound sales workflow (not student-centric).

## How we used Hindsight memory
- **Retain** — `POST /v1/default/banks/recallreach/memories`: every outreach interaction stored with tags (segment, angle, outcome, objection).
- **Recall** — `POST /v1/default/banks/recallreach/memories/recall`: before drafting, retrieve the prospect's history and relevant segment lessons; recalled memories are shown in the UI.
- **Reflect** — `POST /v1/default/banks/recallreach/reflect`: synthesise winning angles per segment and recurring objections; reflection output displayed in the learned panel.
- Local fallback implements the identical retain/recall/reflect interface so the demo runs with zero keys; backend badge in the header shows which is active.

## Tech stack
Node.js (zero-dependency HTTP server), vanilla HTML/CSS/JS single-page UI, Hindsight Cloud memory API, Groq LLM (`openai/gpt-oss-120b`) with template fallback, file-backed local memory store.

## Links (fill before submitting)
- GitHub repo: _TODO_
- Live demo: _TODO_ (deploy: any Node host, start `node server.js`)
- Demo video: _TODO_

## Demo video script (90 seconds, with timestamps)
- **0:00–0:10** Hook: "Stateless AI sends the same pitch forever. RecallReach learns from every reply." Show full UI.
- **0:10–0:25** Learned panel: "Generic pitches: 0% replies. SEO angle for cafés: 100%. Intake angle wins consultancies." 
- **0:25–0:40** Click Blue Door Café: timeline — generic pitch ignored, SEO follow-up got a reply + price objection. "All retained in Hindsight."
- **0:40–1:00** Draft follow-up: left stateless generic draft, right memory draft quoting their reply, winning angle, answering the price objection. Show recalled memories.
- **1:00–1:20** Live learning: add interaction for Mint & Marble ("Send demo", interested) → Retain → stats/angle rates update → regenerate draft, visibly smarter.
- **1:20–1:30** Close: "Retain. Recall. Reflect. Every message makes the next one better. That's RecallReach, powered by Hindsight."

## Social post draft
🚀 Built RecallReach at HackWithHyderabad 4.0 — an outbound prospecting agent that actually learns.
It remembers every reply & objection with @Vectorize Hindsight memory (retain → recall → reflect), discovers which pitch angles win for cafés vs consultancies vs interior studios, and drafts follow-ups that improve with every interaction.
Generic pitch: 0% replies. Learned angle: 100%. Memory matters. 🧠
#HackWithHyderabad #Hindsight #AIAgents #BuildInPublic

## Article outline (content deliverable)
1. The stateless-agent problem in outbound sales
2. Why memory, not a bigger model, is the missing piece
3. Retain/Recall/Reflect mapped to a sales workflow (with code snippets)
4. What the agent learned from 15 interactions (angle reply-rate table)
5. Before/after drafts: seeing learning happen
6. Graceful degradation: Hindsight Cloud + local fallback, Groq + templates
7. What's next: CRM sync, multi-channel, team memory banks

## Live demo instructions for judges
1. Open the live demo link (or run `node server.js`, open localhost:3000).
2. Click any prospect → read the memory timeline.
3. Click "Draft follow-up" → compare before/after drafts + recalled memories.
4. Add an interaction (any angle/reply/outcome) → Retain → watch the learned panel and next draft improve.
5. Header badge shows active memory backend (Hindsight Cloud or local fallback).
