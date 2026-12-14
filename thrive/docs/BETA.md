# Beta plan (10–20 families)

## Who

Parents of children aged 2–5, mixed: first-time and experienced parents, one- and two-parent homes, a few families whose first language isn't English, at least two families with a child with a known developmental difference (to test tone and inclusiveness), a range of incomes. Recruit through friends-of-friends, local parent groups and a pediatric practice's waiting-room flyer (with permission).

## What they do

Add the app to their home screen (Safari → Share → Add to Home Screen), use it for 3 weeks, and talk with us twice (day 3 and day 21, 15 minutes each).

## What we measure

| Question | How | Target |
|---|---|---|
| Do parents understand it fast? | `first_done` metric: seconds from first open to first completed activity; day-3 interview "explain what Thrive does" | Median under 3 minutes |
| Do they come back? | Days with an open / days with a completed activity, weeks 1–3 | 3+ active days a week in week 3 for half of families |
| Is it practical? | "Was that easy to fit in?" after each activity (on-device), swaps and reasons | 75%+ "yes" |
| Do they trust the research notes? | Interview: read one activity's research section, ask what "Emerging evidence" means and whether they'd trust it | Most explain it correctly; nobody reads it as a guarantee |
| Would they pay? | Family page question at $7.99/month (yes/maybe/no), plus the interview: "which would you pick, $7.99/month or $59.99/year?" | 30%+ yes, 60%+ yes or maybe |

Metrics are recorded on each device only. During the beta, ask families to send us the "Download a copy" file (it includes the metrics) at the day-21 call; no analytics service is used.

## Before inviting anyone

- Consent form for the beta (plain language, parent-signed), and a short privacy notice (see `docs/PRIVACY-COPPA.md`).
- Decide whether family accounts are on (needs Supabase; see `ARCHITECTURE.md`). The beta works without them; two-parent sharing is what it adds.
- Confirm the deployment is on a stable address.
