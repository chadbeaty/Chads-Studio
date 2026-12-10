---
name: ai-agency-reverse-engineer
description: Reverse-engineer successful AI/automation agencies and white-label SaaS businesses (for example GoHighLevel SaaSPRENEUR award winners, a competitor list, or any set of agencies) to find which industries, offers, prices and ad funnels have proven they can scale, then match them against a chosen local market (for example Omaha) and score where to launch. Builds a company database with verified/probable/unknown labels, groups winners by industry, reads their Meta Ad Library presence, sizes the local market with free government data, maps local competitors, and ranks industries on a fixed 100-point rubric. Use when asked to reverse engineer agencies, study GHL award winners or Diamond/Platinum/Gold SaaSPRENEURs, find a niche for an AI agency, spy on agency ads, or decide which local industry to launch an automation business in.
---

# AI Agency Reverse Engineer

Study businesses that already scaled, learn what they actually sell and to whom, then find where that model
fits a local market better than the competition does. The goal is the best **profitable, differentiated,
recurring-revenue** opportunity for a small operator, not the most exciting one.

## Ground rules (always)

1. **Every fact gets a source URL, a date and a label**: verified (seen on the company's own page or an official source), probable (strong indirect evidence), unknown (couldn't check). Unknown is never treated as zero or as good news.
2. **Never classify by name.** "Funnels", "Portal", "Phantom" tell you nothing. Open the site, read the product and the customers. If you can't identify the exact entity, mark it unknown and say what you tried.
3. **Award tiers are not revenue.** A GHL tier counts sub-accounts (Diamond = 1,000+). Sub-accounts include free trials, test accounts and bundled seats. Never turn them into customer or revenue figures.
4. **Ads are signals, not proof.** Meta's Ad Library shows no spend or ROAS for commercial ads. Long-running ads, many variations and repeated offers are competitive-intelligence signals only. Never call an ad "profitable" or "winning".
5. **Never invent** counts, prices, complaints, competitors or reviews. A small honest sample beats a big made-up one.
6. **Scores can only drop for missing data.** Don't round up to make an industry look attractive. Explain every point.
7. **Read only public pages.** Don't log in, don't get around blocks. If Facebook or a site blocks automated access, record "blocked" and move on.
8. **Research before building.** This skill ends in a recommendation and an MVP spec, not code.

## Inputs to confirm (ask only if missing)

- **Company set**: an award page (default https://levelup.gohighlevel.com/awards, tier Diamond), a list of names, or a list of URLs.
- **Target market**: a metro (default the one in the project's notes, e.g. Omaha–Council Bluffs MSA, CBSA 36540).
- **Candidate industries**: default list in `references/industries.md`.
- **Budget stance**: default lean (hosted/cloud, under ~$50/month before the first client).

## Step 1: Get the company list from the source

For GoHighLevel's awards page, the tiers are all in the DOM at once (tab clicks only toggle visibility).
Use `scripts/ghl-awards.cjs` to pull names by tier from the elements with classes `list--gold`,
`list--platinum`, `list--diamond` inside the `.saaspreneur-award` section (affiliate awards sit in a
separate `.affilionaire` section: exclude them). Save the list with the date pulled. If the page structure
changed, find the new container and write down how you confirmed which list is which tier.

## Step 2: Build the database (Part 1)

One entry per company with the fields in `references/database-fields.md` (website, real industry, ideal
customer, type, core product, problems solved, public pricing, acquisition, published customer numbers,
GHL white-label evidence, difference from a general AI agency, Facebook Page). Split big lists into slices
of ~25–30 and research them in parallel if subagents are available.

## Step 3: Classify (Part 2)

Group by actual industry using `references/industries.md`. Count repeats. Separate **who they sell to**
(end businesses vs. agency owners vs. course buyers), because "sells GHL to agencies" is a different business
from "runs automation for roofers". Flag the models a small operator can copy: vertical done-for-you,
vertical SaaS with a snapshot, course + software bundle, affiliate-led.

## Step 4: Meta Ad Library (Part 3)

Follow `references/meta-ad-library.md`: find the advertiser Page from the company's own site first, then
read active US ads (count, oldest start date, start-date spread, video vs image, variations, hooks quoted
verbatim, offers, audience, landing page, CTA, funnel). Organic posts are not ads. Unidentifiable = unknown.

## Step 5: Local market (Part 4)

Follow `references/local-market.md`: establishment counts from BLS QCEW (free CSV, no key), nonemployer
counts, licensing lists, ability to pay, local agencies and vertical software already selling to each
industry, a small honest sample of local business websites and reviews, associations, and dated evidence
of unmet demand.

## Step 6: Replicability (Part 5)

For the top 10 industries: what the winner actually sells, the minimum viable version, whether GHL can
power it (snapshots, workflows, Voice/Conversation AI, review requests, calendars), which AI is truly
needed, what needs custom code, per-client operating cost, onboarding fee, monthly price, sales difficulty,
competitive risks, retention, and how it expands to other cities. Use `references/ghl-economics.md`.

## Step 7: Score and rank (Part 6)

Use the rubric in `references/scoring.md` exactly (20/20/20/15/10/10/5). Write one line of evidence per
criterion. Then pick the top three and one first industry, and write a one-page MVP spec.

## Output

Save to `research_notes/<title>/` (raw notes) and `reports/<title>.md` (final), with these sections:
1. Company database (table + per-company notes) 2. Industry classification 3. Top 10 opportunities
4. Meta advertising analysis 5. Local competitor analysis 6. Pricing and model comparisons
7. Top three industries 8. First industry to launch 9. MVP product spec 10. Sources and confidence.
Lead with a short plain-language summary. Keep a "what we couldn't check" list.

If the deep-research skill is available, use it to run Steps 2–6 in parallel and hand the report writer
the rubric and the 10 sections above.
