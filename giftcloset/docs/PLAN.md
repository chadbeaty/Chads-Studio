# Gift Closet Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A phone-first gift idea list you talk to: ideas date-stamped, filed by person, marked bought.

**Architecture:** Static site, no build step: plain HTML, CSS and ES modules in `giftcloset/public/`. Pure logic (`parse.js`, `store.js`) is tested with `node --test`; the screen is tested with Playwright against a tiny static server. Data lives in `localStorage` on the phone.

**Tech Stack:** HTML, CSS, vanilla JS modules, Web Speech API (optional), service worker, Node 22 test runner, Playwright.

**Spec:** `giftcloset/docs/DESIGN.md`

## Global Constraints

- Fonts: Shrikhand (display), Sofia Sans (UI), self-hosted woff2. No other faces.
- Colours: tissue #F4F2F7, ink #22202A, ribbon #E2304A; six wraps (raspberry dot, spruce stripe, mustard confetti, cobalt gingham, mint chevron, plum argyle), "Not sure yet" = plain tissue.
- No accounts, no network calls besides loading the app itself. No analytics.
- Storage key `giftcloset:v1`, shape `{ version: 1, people: Person[], ideas: Idea[] }`.
- Date stamp format: `Fri, Dec 26 · 9:14 PM` (en-US, local time).
- No emoji as icons; icons are inline SVG.

## Review Focus

- A short name inside another word ("Al" in "also") must not file the idea: whole-word match only.
- Lower-case and possessive names ("emma's") must still match.
- Empty or whitespace-only text must not save.
- Broken JSON in storage, or a bad backup file, must not crash or wipe the list.
- Deleting a person who has ideas moves those ideas to "Not sure yet"; nothing is lost.

---

### Task 1: Parsing (who, price, tidy)

**Files:** Create `giftcloset/public/parse.js`, `giftcloset/tests/unit/parse.test.mjs`, `giftcloset/package.json`

**Interfaces — Produces:**
- `findPerson(text: string, people: Person[]): string | null` → id of the person whose name (or, for `kind: "wife"`, the word "wife") appears first in the text, whole word, case-insensitive, possessive allowed.
- `findPrice(text: string): string | null` → `"$60"` from `$60`, `$59.99`, `60 bucks`, `60 dollars`.
- `tidy(text: string): string` → trimmed, single-spaced, first letter capitalised.

- [ ] Tests: `findPerson("Emma wants the Lego treehouse", [emma])` → emma.id; `"get emma's bike"` → emma.id; `"also a scarf"` with person "Al" → null; `"for my wife, a robe"` with one wife → wife.id; two names → first mentioned; `findPrice("about 60 bucks")` → `"$60"`; `findPrice("$59.99 at Target")` → `"$59.99"`; `findPrice("size 6")` → null; `tidy("  lego   set ")` → `"Lego set"`.
- [ ] Run `node --test tests/unit` → FAIL; implement; → PASS; commit.

### Task 2: Store (save, load, backup)

**Files:** Create `giftcloset/public/store.js`, `giftcloset/tests/unit/store.test.mjs`

**Interfaces — Produces:** `createStore(storage: Storage, now?: () => Date)` returning `{ state, addPerson(name, kind), updatePerson(id, patch), removePerson(id), addIdea(text, personId), updateIdea(id, patch), toggleGot(id), removeIdea(id) → Idea, restoreIdea(idea), exportJSON(): string, importJSON(json): void (throws on bad input, state untouched), exportText(): string }`. `Person = { id, name, kind: "kid"|"wife"|"friend"|"family", wrap: 0-5 }`, `Idea = { id, text, personId|null, createdAt: ISO, gotAt: ISO|null }`.

- [ ] Tests: add + reload from same storage keeps data; broken JSON in storage → empty state; `removePerson` sets their ideas' `personId` to null; `toggleGot` sets/clears `gotAt`; `importJSON("nope")` throws and keeps state; `exportText()` groups by person with date stamps; new people cycle wraps 0→5.
- [ ] FAIL → implement → PASS → commit.

### Task 3: The screen

**Files:** Create `giftcloset/public/index.html`, `styles.css`, `app.js`, `giftcloset/tests/e2e/serve.mjs`, `giftcloset/tests/e2e/flow.mjs`

**Interfaces — Consumes:** Tasks 1–2.

Screen: wordmark; people rail (Everyone, each person with count, Not sure yet, + Person); band in the selected person's wrap; ideas newest first (text, price tag, person, date stamp, Got it); bought ones last, crossed off with bought date; wrapped-box talk button; talk sheet (textarea, iPhone keyboard-mic hint or live speech, person chips auto-picked as you type, Save); idea sheet (edit, person, Got it, Delete); toast with Undo; More menu (Send me a copy, Save backup file, Load backup file, Add to home screen help).

- [ ] Playwright flow (phone viewport): first visit shows empty state → add "Emma" (Kid) and "Sara" (Wife) → talk sheet, type "Emma wants the Lego treehouse, about 60 bucks" → chip auto-picks Emma → Save → idea shows "$60" and today's stamp → "my wife wants a robe" files to Sara → Got it moves it to bottom → delete + Undo restores → reload keeps everything → whitespace-only can't save → no sideways scroll at 375px.
- [ ] FAIL → implement → PASS → screenshots checked by eye → commit.

### Task 4: Home-screen app

**Files:** Create `giftcloset/public/manifest.webmanifest`, `sw.js`, `icons/*`, `fonts/*`

- [ ] Icon (gift box from above) as SVG + 180/192/512 PNGs; manifest; network-first service worker; `navigator.storage.persist()`.
- [ ] Playwright: second load offline still shows the list. Commit.

### Task 5: Ship

**Files:** Create `giftcloset/vercel.json`, `giftcloset/README.md`, `.github/workflows/giftcloset-ci.yml`; modify `CLAUDE.md`, root `README.md`.

- [ ] `vercel.json`: twofold's `ignoreCommand`, `framework: null`, `installCommand: "true"`, `buildCommand: "true"`, `outputDirectory: "public"`, `sw.js` no-cache header.
- [ ] CI runs unit tests + Playwright flow. Push, draft PR, checks green, merge.
- [ ] Vercel project `gift-closet` (team AI Toolbox, not connected to GitHub, previews off), production deploy from `main`, check the live page.
