# Independent review procedure

Needed before any activity can carry the seal. Thrive must not name reviewers, imply endorsements or describe partnerships that don't exist.

## Who

Independent professionals with relevant credentials: e.g. a developmental-behavioral pediatrician, a pediatric occupational or speech-language therapist, an early-childhood education researcher, a licensed child psychologist. Two reviewers per activity is the goal; one is the minimum. Reviewers declare any relationship with Thrive (a flat review fee is fine and is disclosed).

## What they get

The packet at `/review` on the live app (printable): every strong/moderate activity with its full content, sources (with DOIs) and safety notes, the checklist, and the decision template.

## Checklist (same ids as `src/lib/reviewChecklist.ts`)

- `age`: age range is developmentally appropriate.
- `safety`: safety notes and supervision level are adequate.
- `instructions`: clear; doable in the stated time.
- `sources`: each source exists and says what the summary says.
- `class`: the evidence class is fair (no "skill matters" → "activity works" leaps).
- `claims`: no wording promises outcomes or implies the child will be smarter or ahead.
- `inclusive`: works across families (language, income, disability, family structure) or says how to adapt.

## Recording a decision

Add an entry to `src/content/reviews.ts`:

```ts
{ activityId, reviewer, credentials, independence, decision: "approved" | "changes-requested" | "rejected", confirmed: [...ids], notes, date: "YYYY-MM-DD" }
```

Keep the signed review (email or PDF) outside the repo. A change to an activity's content must bump its `updated` date, which automatically removes the seal until it is re-reviewed. Reviews expire after 24 months.

Also worth a separate safety review (all ages) and a review of the older-age roadmap outlines before activities are written for 5+.
