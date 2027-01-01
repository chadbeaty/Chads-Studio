# Pauseworthy

The website and sales desk for Pauseworthy, a studio that studies the ads a brand's competitors keep running and turns that into original video ads. It's for companies doing $5M+ a year or venture-backed, already spending on ads. The one offer is a free competitor ad analysis.

Live at https://pauseworthy.vercel.app (temporary address, hidden from Google). Next.js, no database, no paid services. Look and reasoning: [`docs/DESIGN.md`](docs/DESIGN.md). Market and prices: [`docs/MARKET.md`](docs/MARKET.md). Finding clients: [`docs/PLAYBOOK.md`](docs/PLAYBOOK.md).

## Where things live

| To change | Open |
| --- | --- |
| Prices, ads per package, what's included | `src/content/pricing.ts` |
| Turnaround, reply time, the two main buttons, ad length | `src/content/site.ts` |
| Services and the eight steps | `src/content/services.ts` |
| The ads shown | `src/content/work.ts` |
| The worked examples (made-up markets) | `src/content/studies.ts` |
| Industry pages | `src/content/industries.ts` |
| Questions and answers | `src/content/faq.ts` |

Every page reads from those files, so one change updates the whole site.

## Add a real ad

1. Put the video (`.mp4`, upright, under about 8 MB) and a still from it in `public/work/`. The still needs six files: `name-320`, `-480` and `-720`, each as `.avif` and `.webp` (`scripts/stills/web.py` makes them).
2. Add an entry to `ADS` in `src/content/work.ts` with `video: { src: "/work/name.mp4" }`. Add `captions: "/work/name.vtt"` if the words aren't burned in.
3. Set `kind: "client"` only for work a client paid for and agreed to show. Everything else stays `"concept"` and says so on the frame.
4. Set `aiActor: true` if anyone on screen was made with AI. The frame then says so, always. New York has required it in ads since June 2026.

## The desk

`/desk`, with the password in `ADMIN_PASSWORD`. Everyone who wrote in and every company we found is in one list, with a status from New to Retainer, notes, a spreadsheet, and delete.

- **Requests** come from the form through `/api/leads`. Bots that fill in the hidden box are kept but marked as likely spam. Repeat senders are slowed down, with a cap of 150 a day.
- **Companies we found** go in with "Add a company". Only the name is needed.
- **The report** is built on the company's page: their competitors' live ads, what we noticed, the gap, three ideas, and a sample video for the best ones (MP4 or WebM, up to 42 MB). It can't be shared until it's finished.
- **The private link** (`/for/...`) shows a copy made for sharing, so notes and contact details never reach it. Saving the report again updates the page. "Turn the link off" kills it. The address is 128 random bits, hidden from search engines, and never sent to the visit counter.
- **Opens** are counted by the page itself, so most email scanners don't count. "Open it without counting" is for your own looks. Treat the count as a hint.
- **The email** is a draft. Nothing is ever sent to a prospect from here.

Everything is a private file in Vercel Blob storage (`leads/`, `reports/`, `opens/`, `files/`). The free plan has monthly limits on saves, look-ups and downloads; sample videos use the most. If a limit is hit, nothing is charged, but saving and videos stop until it resets.

Emails (new requests, "let's talk", and a thank-you) are off until `RESEND_API_KEY`, `EMAIL_FROM` and `OWNER_EMAIL` are all set.

## Visits and taps

`public/count.js` counts page views and button taps with Vercel Web Analytics (free, no cookies). Taps show up as pages named `/event/...`: `cta-hero`, `plan-pilot`, `form-start`, `form-sent`, and `form-left-at-email` when someone gives up. Nothing typed is ever sent. Links shared as `?from=linkedin-post` are counted separately and saved with the lead, so give each post its own word. Keep `/privacy` in step with this.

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

Accounts, payments, ordering, client approvals, automatic ad collection (Facebook's terms bar it) and bulk email. Leads are plain files with an id, so they can move to a database later without touching the form.
