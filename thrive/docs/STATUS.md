# Status (2026-12-14)

## Done

**M1 Research foundation**
- 65 sources, every one traceable (DOI checked against Crossref or page fetched), each labelled by study type and whether it can show cause. 29 can.
- Evidence standard with four classes and seal rules, enforced by tests (`docs/EVIDENCE.md`).
- 10 stages from birth to 18; ages 2–5 have CDC milestones quoted verbatim; older stages are outlines.
- 102 activities for ages 2–5 across all eight areas (12–14 each): 41 milestone-supporting, 51 enrichment, 10 optional challenges. 11 strong, 20 moderate, 20 emerging, 51 expert-informed. Household materials, easier/harder versions, safety notes, supervision levels.

**M2 Product design**: "the doorframe" (`docs/DESIGN.md`). Three tabs (Today / Explore / My Child), no dashboards, no streaks, no feed, no weekly admin. Redesigned 2026-12-14 for busy parents: one idea a day, completion optional.

**M3 Functional MVP**
- Onboarding (3 steps, about a minute), Today, activity detail, swap with reasons, Roadmap, Progress, Family (children, minutes, missing materials, sharing, plan, data export/erase), Research, Privacy, reviewer packet, sign-in and partner invite.
- Deterministic engine adapting to completions, skips, swaps, interests, materials and time.
- Multiple children, exact age from birthday in months, free/Family Plus entitlements (beta all-access).
- Installable on iPhone (manifest, icons, safe areas).
- Family accounts and two-parent sync: built and tested, waiting on a Supabase project (see below).

**M4 QA**: 42 unit and database tests (content and evidence rules, engine, age math incl. leap days, Row Level Security on real Postgres), 15 browser tests (full parent flow on an iPhone screen, every page on desktop, security headers), monthly citation re-check, CI on every change.

**M5 Beta prep**: beta plan and metrics (`docs/BETA.md`), on-device metrics (time to first activity, opens, completions, swaps, practicality answers, would-you-pay answer), legal review questions (`docs/PRIVACY-COPPA.md`).

Live at https://thrive-ai-toolbox2.vercel.app (Vercel project `thrive`, free).

## Outstanding (needs the owner or an outside expert)

1. **Independent expert review.** No activity carries the seal until a qualified reviewer approves it (`docs/REVIEW.md`). Also a safety review of all 102 activities.
2. **Supabase project** for family accounts: pause a free project or upgrade (~$25/month). Then apply the migration and set two env vars.
3. **Legal review** of privacy, COPPA and state laws before public launch; privacy policy and terms.
4. **Payments**: Stripe after the beta pricing test; entitlements already gate by plan.

## Known limitations and research gaps

- Evidence levels are our reading of the research, not yet checked by an independent reviewer.
- Half the library is expert-informed (sensible, not directly tested). Thin areas: life skills (chores, money, dressing), creativity and some social activities rest mostly on guidance and observational studies.
- Several "moderate" ratings come from classroom or lab studies; whether effects carry over to 10 minutes at home is unknown.
- Ages 0–2 and 5–18 are roadmap outlines only (no activities); they need expert review before content is written.
- CDC milestones are the US checklists (2022). No other countries' norms yet; English only.
- Two parents editing the same child at the same moment: last write wins.
- Beta metrics live on each phone; there's no central analytics by design.
- Not yet run on a physical iPhone (tested on an emulated iPhone 13 screen).
