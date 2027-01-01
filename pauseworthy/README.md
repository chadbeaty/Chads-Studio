# Pauseworthy

The website for Pauseworthy, a studio that makes UGC-style video ads for businesses. It shows the work, explains the packages, and turns visitors into leads through one offer: three free ad ideas.

Live at https://pauseworthy.vercel.app (temporary address, hidden from Google). Next.js, no database, no paid services. Look and reasoning: [`docs/DESIGN.md`](docs/DESIGN.md).

## Where things live

| To change | Open |
| --- | --- |
| Prices, ads per package, what's included | `src/content/pricing.ts` |
| Turnaround, reply time, number of free ideas, ad length | `src/content/site.ts` |
| The ads shown | `src/content/work.ts` |
| Industry pages | `src/content/industries.ts` |
| Questions and answers | `src/content/faq.ts` |

Every page reads from those files, so one change updates the whole site.

## Add a real ad

1. Put the video (`.mp4`, upright, under about 8 MB) and a still from it in `public/work/`. The still needs six files: `name-320`, `-480` and `-720`, each as `.avif` and `.webp` (`scripts/stills/web.py` makes them).
2. Add an entry to `ADS` in `src/content/work.ts` with `video: { src: "/work/name.mp4" }`. Add `captions: "/work/name.vtt"` if the words aren't burned in.
3. Set `kind: "client"` only for work a client paid for and agreed to show. Everything else stays `"concept"` and says so on the frame.
4. Set `aiActor: true` if anyone on screen was made with AI. The frame then says so, always. New York has required it in ads since June 2026.

## Leads

- The form posts to `/api/leads`. Each enquiry is one private file in Vercel Blob storage; photos and PDFs sit next to it.
- Read them at `/desk` with the password in `ADMIN_PASSWORD`. Set a status, keep notes, download a spreadsheet, delete.
- Bots that fill in the hidden box are kept but marked as likely spam. Repeat senders are slowed down, and there's a cap of 150 a day.
- Storage is on Vercel's free plan, which has a monthly limit on saves and look-ups. If it's ever reached, the form says it couldn't save and keeps what was typed; nothing is charged.
- Emails (to the owner, and a thank-you to the person) are off until `RESEND_API_KEY`, `EMAIL_FROM` and `OWNER_EMAIL` are all set.

## Visits and taps

`public/count.js` counts page views and button taps with Vercel Web Analytics (free, no cookies). Taps show up as pages named `/event/...`: `cta-hero`, `plan-growth`, `form-start`, `form-sent`, and `form-left-at-email` when someone gives up. Nothing typed is ever sent. Links shared as `?from=chicago-roofers` are counted separately and saved with the lead, so give each post its own word. Keep `/privacy` in step with this.

## Hidden from Google for now

Until `SITE_URL` is set, every page asks search engines to stay away, so the temporary address doesn't get listed. When the real domain is attached, set `SITE_URL=https://thedomain.com` in Vercel and redeploy.

## Run it

```sh
cp .env.example .env.local    # then fill in ADMIN_PASSWORD and SESSION_SECRET
npm install
npm run dev
```

Checks: `npm run lint`, `npm run typecheck`, `npm test`, then `npm run build && npm run test:e2e` (in a cloud session: `PW_CHROMIUM=/opt/pw-browsers/chromium npm run test:e2e`).

## Hosting

Vercel, team "AI Toolbox", project `pauseworthy` (root directory `pauseworthy`, Node 22, preview builds off, no login wall). Pushes to `main` deploy. It uses the **private** Blob store `pauseworthy-leads`, plus `ADMIN_PASSWORD` (12+ characters) and `SESSION_SECRET` (32+). Changing either signs everyone out of `/desk`.

## Not built on purpose

Accounts, payments, ordering and client approvals. Leads are plain files with an id, so they can move to a database later without touching the form.
