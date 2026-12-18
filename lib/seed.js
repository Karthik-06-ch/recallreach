// Fictionalised demo data. No real businesses, people, or phone numbers.
// Each interaction is a memory the agent retains; outcomes teach it which
// message angles work for which segment.
const prospects = [
  { id: "p1", name: "Blue Door Café", segment: "Café", city: "Hyderabad", hook: "new rooftop seating, 4.6★ on Google, no website", stage: "Replied" },
  { id: "p2", name: "Kesar Coffee House", segment: "Café", city: "Pune", hook: "opened 2 months ago, strong Instagram, menu only in highlights", stage: "Meeting booked" },
  { id: "p3", name: "Mint & Marble Café", segment: "Café", city: "Bengaluru", hook: "work-friendly café, listed on aggregators only", stage: "No reply" },
  { id: "p4", name: "NorthStar Overseas", segment: "Consultancy", city: "Vijayawada", hook: "pushing UK Jan intake, owner posts daily reels", stage: "Interested" },
  { id: "p5", name: "EduBridge Consultants", segment: "Consultancy", city: "Warangal", hook: "MBBS-abroad niche, leads via Google Form", stage: "Replied" },
  { id: "p6", name: "SkyPath Education", segment: "Consultancy", city: "Khammam", hook: "new branch, hiring counsellors", stage: "Objection" },
  { id: "p7", name: "Atelier Nine Interiors", segment: "Interior Studio", city: "Hyderabad", hook: "turnkey 3BHK projects, 12k Instagram followers, no website", stage: "Interested" },
  { id: "p8", name: "Casa Form Studio", segment: "Interior Studio", city: "Chennai", hook: "award post last month, portfolio only on Instagram", stage: "No reply" },
  { id: "p9", name: "Woodline Interiors", segment: "Interior Studio", city: "Pune", hook: "own factory, 10-year warranty claim in posts", stage: "Objection" },
  { id: "p10", name: "Harbour Lights Café", segment: "Café", city: "Kochi", hook: "seaside café, tourists search Google before visiting", stage: "Won" },
];

// angle: the pitch angle used. outcome teaches the agent what works.
const interactions = [
  { prospectId: "p1", day: "Day 1", type: "Outreach sent", angle: "generic-features", message: "Hi, we build websites with menus, galleries and booking forms…", reply: "", objection: "", outcome: "no-reply" },
  { prospectId: "p1", day: "Day 4", type: "Follow-up sent", angle: "seo-google", message: "People searching 'rooftop café near me' find aggregators, not you. A site helps you show up higher on Google…", reply: "Interesting. We get calls asking for the menu. What would it cost?", objection: "price", outcome: "replied" },
  { prospectId: "p2", day: "Day 1", type: "Outreach sent", angle: "demo-first", message: "Made a demo café site to show the style — yours would carry your menu and photos…", reply: "Looks premium. Can we talk tomorrow?", objection: "", outcome: "meeting" },
  { prospectId: "p3", day: "Day 1", type: "Outreach sent", angle: "price-led", message: "Websites starting at a low price this month…", reply: "", objection: "", outcome: "no-reply" },
  { prospectId: "p3", day: "Day 5", type: "Follow-up sent", angle: "generic-features", message: "Following up — we offer galleries, blogs, forms…", reply: "", objection: "", outcome: "no-reply" },
  { prospectId: "p4", day: "Day 1", type: "Outreach sent", angle: "intake-season", message: "UK Jan intake applications are opening — students Google consultancies before they walk in…", reply: "True, enquiries doubled this month. Send details.", objection: "", outcome: "interested" },
  { prospectId: "p5", day: "Day 1", type: "Outreach sent", angle: "generic-features", message: "We build consultancy websites with course pages…", reply: "", objection: "", outcome: "no-reply" },
  { prospectId: "p5", day: "Day 3", type: "Follow-up sent", angle: "intake-season", message: "MBBS seats fill fast this intake — a site with eligibility + deadlines helps you show up higher on Google…", reply: "We use a Google Form now. How is a site better?", objection: "already-have-something", outcome: "replied" },
  { prospectId: "p6", day: "Day 1", type: "Outreach sent", angle: "intake-season", message: "New branch + intake season — a website gives you an edge over other consultancies…", reply: "We already have a website, just not renewed it.", objection: "already-have-website", outcome: "objection" },
  { prospectId: "p7", day: "Day 1", type: "Outreach sent", angle: "portfolio-verify", message: "Clients find you on Instagram, then Google you to verify — right now they land on JustDial competitors…", reply: "That actually happened last week. Tell me more.", objection: "", outcome: "interested" },
  { prospectId: "p8", day: "Day 1", type: "Outreach sent", angle: "generic-features", message: "We design portfolio websites with project galleries…", reply: "", objection: "", outcome: "no-reply" },
  { prospectId: "p9", day: "Day 1", type: "Outreach sent", angle: "portfolio-verify", message: "Your factory + warranty story deserves a page Google can rank…", reply: "Most clients come by referral. Not sure we need it.", objection: "referrals-enough", outcome: "objection" },
  { prospectId: "p10", day: "Day 1", type: "Outreach sent", angle: "seo-google", message: "Tourists search Google before visiting — a site with photos, menu and directions helps you show up higher…", reply: "Yes, let's do it. Sending photos today.", objection: "", outcome: "won" },
  { prospectId: "p2", day: "Day 6", type: "Call notes", angle: "demo-first", message: "Owner loved demo; wants online table booking later. Price discussed only after interest.", reply: "", objection: "", outcome: "meeting" },
  { prospectId: "p7", day: "Day 4", type: "Follow-up sent", angle: "competitor-gap", message: "Two studios near you rank on Google for '3BHK interiors' — neither has your project quality…", reply: "Send the proposal.", objection: "", outcome: "interested" },
];

module.exports = { prospects, interactions };
