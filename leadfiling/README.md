# LeadFiling

Shows Chicago subs new construction jobs and the general contractor to call. Live at https://leadfiling.com.

No packages, no database. Plain Node functions on Vercel, city data from Chicago's open permits, email through Resend.

## What's where
| Path | What it does |
| --- | --- |
| `/`, `/drywall`, `/painting`… | Three fresh jobs for that trade, then the signup |
| `/in` | After signup: up to 12 jobs to call today |
| `/today` | For the owner. Facebook posts and texts, ready to copy. Not linked or indexed |
| `/api/signup` | Saves the person (Resend + Formspree) and emails three jobs |
| `/api/morning` | The morning email. Runs daily at 14:00 UTC. `?preview=drywall` shows what it looks like |
| `/api/unsubscribe` | One-tap unsubscribe |

- `lib/jobs.mjs` turns a permit into a job: plain title, who to call, which trades are listed.
- `lib/trades.mjs` is the list of trades.
- `lib/list.mjs` decides who gets what.
- `legacy/old-site.tar.gz` holds the old pages for other cities and the articles. `build.mjs` unpacks them. Their data stops at Oct 30, 2026.

## The rules that matter
- **Call the general contractor.** The first contact on a Chicago permit is usually the owner or architect. The old site and email got this wrong on every job. We only use contacts typed "general contractor", never an owner acting as their own.
- "Not on it" means the permit doesn't list that trade. It doesn't mean the job is open. Say so.
- Never show homeowner names. Facebook posts and texts use the street name only.
- Prices are the owner's call.
- The site doesn't promise emails or take payment until `RESEND_API_KEY` is set.

## Settings on Vercel
| Name | Needed for |
| --- | --- |
| `RESEND_API_KEY` | Email. Needs full access, because it keeps the list too |
| `CRON_SECRET` | Lets only Vercel start the morning email |
| `SOCRATA_APP_TOKEN` | Optional. Higher limits on the city's data |

After changing one, redeploy.

## The list (Resend → Contacts)
- First name = trade, like `drywall`.
- Last name = plan: `trial`, `free`, `hammer`, `foreman`, `gcpro`. Add neighborhoods after a colon: `foreman: West Town, Logan Square`.
- `trial` gets every morning for 14 days from the day they joined, then the free Monday email.
- When someone pays, change their last name by hand.
- Free Resend plan: 100 emails a day, 3,000 a month.

The city posts permits around 7 AM Chicago time, one day behind. That's why the email goes after 8 AM and not before.

## Putting changes live
The Vercel project `leadfiling` builds this folder (root directory `leadfiling`). It isn't connected to GitHub, so a push doesn't publish by itself. Create a production deployment from the commit, or connect the repo under the project's Settings > Git.

Always send the project settings with it: root directory `leadfiling`, build `node build.mjs`, install `true`, output `public`, no framework. On December 26, 2026 a deployment made without them built the top of the repo, and leadfiling.com showed Barrel Talk for about a minute and a half until it was rolled back. The root directory is now saved in the project too. Right after a deployment, check that the front page title says LeadFiling and that `/drywall` and `/today` load. If not, roll back to the last good one. After a rollback, new deployments wait until they're promoted.

The site from before December 23, 2026 is deployment `dpl_Gy5cauNrgyHS1CcG1PJwFEso1p3U`, if it's ever needed.

## Work on it
`npm test`, `npm run build`, `npm run dev` (http://localhost:4321).
