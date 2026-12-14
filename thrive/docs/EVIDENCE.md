# The evidence standard ("Thrive Evidence Reviewed")

Our internal quality standard. It is **not** an endorsement or certification by Harvard, the CDC, the AAP or anyone we cite, and the app says so wherever sources appear.

## Every activity carries

Name, age range (months), primary area and side benefits, skill, why, steps, minutes, frequency, materials, setting, what they're practicing, evidence class with a plain note, sources, safety notes, supervision level, easier/harder versions, and a last-updated date.

## Four evidence classes

| Class | Means | Library |
|---|---|---|
| Strong | Multiple high-quality studies (e.g. a meta-analysis of trials) or established guidance from an authoritative body (AAP, WHO, AASM) that directly supports the activity | 11 |
| Moderate | Relevant trials or experiments with limits (small, classroom rather than home, short follow-up) | 20 |
| Emerging | A single study, or links that don't show cause and effect | 20 |
| Expert-informed | Age-appropriate and sensible, recommended by experts, not directly tested for an outcome | 51 |

Activities based only on the Harvard Center on the Developing Child's activity guides are rated expert-informed, because the guide itself states its suggestions haven't all been proven effective.

## Rules (enforced by `tests/unit/content.test.ts`)

- Every source exists in `src/content/sources.ts`, has a URL, and a DOI where one exists. `npm run check:sources` matches each DOI's title and year against Crossref; non-DOI sources are fetched. Last full pass: 2026-12-14, all 65 OK.
- Strong and moderate activities must cite a trial/meta-analysis or authoritative guidance. Strong needs a meta-analysis or non-checklist guidance.
- Long-term (longitudinal) studies are never marked causal: "shows a link, not proof of cause".
- "Skill matters" is not "activity builds skill": a study showing self-control predicts later outcomes doesn't upgrade a self-control game.
- Banned wording in activities: promises of outcomes ("guarantee", "proven to", "will make … smarter", "genius", "boosts IQ", "scientifically proven").
- Activities that need water or coins must carry safety notes (others carry them where relevant).
- Milestones are quoted verbatim from the CDC's 2022 checklists (Zubler et al., 2022), labelled as things 75% or more of children do, with a pediatrician note.

## The seal

An activity shows "Thrive Evidence Reviewed" only when `sealCheck()` passes:

1. Evidence class is strong or moderate.
2. Every cited source is present and was re-checked in the last 24 months, and at least one is a trial/meta-analysis or authoritative guidance.
3. An independent child-development professional approved it (recorded in `src/content/reviews.ts`) within 24 months, on or after the activity's last change.

Today `REVIEWS` is empty, so **no activity carries the seal**. A test fails if anyone adds a seal without a review. See `docs/REVIEW.md`.
