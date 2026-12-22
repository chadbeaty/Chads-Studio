# Deployment

- Vercel, team "AI Toolbox", project `taxreturniq`, root directory `taxreturniq`. No environment variables, Vercel Authentication on for all addresses, because the owner is the only user. Live at https://taxreturniq.vercel.app (sign in with the owner's Vercel account). The first production deploy (2026-12-22) was made by hand from the working branch. Once this is on `main`, pushes to `main` deploy.
- The same browser tests can run against a live address with `LIVE_URL=<address> npm run test:e2e`, but only one that isn't behind the login.
- `vercel.json` skips a build when this folder hasn't changed.
- `npm run build` first copies the reading engines into `public/ocr` (about 18 MB, not in git).
- Pages are rendered per request because each needs a fresh script code. They hold no personal data.
- Updating the app doesn't touch saved returns. If the stored format changes, raise `v` and write an upgrade step in `src/ui/store.tsx` before release.
- Roll back from the project's Deployments page in Vercel: open the last good one and choose Promote to Production.
- Running cost today: $0 beyond the existing Vercel plan. Vercel's free plan is for non-commercial use, so charging customers would need the paid plan.
