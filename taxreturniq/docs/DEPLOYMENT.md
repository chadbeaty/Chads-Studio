# Deployment

- Vercel, team "AI Toolbox", project `taxreturniq`, root directory `taxreturniq`. No environment variables.
- `vercel.json` skips a build when this folder hasn't changed.
- `npm run build` first copies the reading engines into `public/ocr` (about 18 MB, not in git).
- Pages are rendered per request because each needs a fresh script code. They hold no personal data.
- Updating the app doesn't touch saved returns. If the stored format changes, raise `v` and write an upgrade step in `src/ui/store.tsx` before release.
- Roll back from the project's Deployments page in Vercel: open the last good one and choose Promote to Production.
- Running cost today: $0 beyond the existing Vercel plan. Vercel's free plan is for non-commercial use, so charging customers would need the paid plan.
