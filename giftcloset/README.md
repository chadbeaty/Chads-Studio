# Gift Closet

The owner's gift idea list (2026-12-26): "Super simple and can just talk to it to record ideas with date stamps." Just for him, on his phone.

Tap the box, say the idea ("Emma wants the Lego treehouse, about 60 bucks"), save. It's stamped with the date and time and filed under the person it names. Tap **Got it** when it's bought so nothing gets bought twice.

- **Talking:** on iPhone it opens the keyboard and points to the keyboard's mic (Apple dictation is the one that always works in home-screen web apps). On Android and desktop Chrome it listens with the browser's own speech recognition, with typing as the fallback.
- **Filing:** a person's name anywhere in the words (whole word, any case, "Emma's" too), or "wife" for the person marked Wife. First one mentioned wins. No name: "Not sure yet", or tap a person.
- **Prices:** "$60", "$59.99", "60 bucks", "60 dollars" show as a price tag.
- **Storage:** `localStorage` on the phone (key `giftcloset:v1`), nothing leaves it. Asks the browser to keep the storage. Added to the iPhone home screen, it isn't subject to Safari's 7-day clean-up. Backups under **More**: "Send me a copy" (text), "Save a backup file", "Load a backup file".
- **Offline:** a network-first service worker (`public/sw.js`). Bump `CACHE` there when adding files.

Design notes: `docs/DESIGN.md`. Plan: `docs/PLAN.md`.

## Files

- `public/` is the whole site: `index.html`, `styles.css`, `app.js` (screen), `parse.js` (who and price), `store.js` (saving, backups, date stamps), `sw.js`, `manifest.webmanifest`, `icons/`, `fonts/` (Shrikhand, Sofia Sans; OFL).
- No build step and no dependencies.

## Run and test

```sh
npm start          # http://localhost:8090
npm test           # parsing and saving
npm run test:e2e   # phone flow in Chromium (Playwright); SHOTS_DIR=dir saves screenshots
```

CI: `.github/workflows/giftcloset-ci.yml`.

## Hosting

Vercel, team "AI Toolbox", project `gift-closet`, output directory `public`, no build. Not connected to GitHub (so pushes don't use up the free plan's deployment count): publish a new version by creating a production deployment of this folder. Preview builds are off.
