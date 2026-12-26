# Gift Closet: design

Owner's ask (2026-12-26): "a simple gift idea app that I can use to track gift ideas for my kids, wife, friends and family. Super simple and can just talk to it to record ideas with date stamps." Just the owner, on his phone (owner's answer: "Just me").

## Intent

Catch a gift idea the second you hear it, before it's gone, and have it waiting when a birthday or Christmas comes around. Speed of capture beats everything else.

- **Goals:** one tap to start talking; every idea date-stamped; ideas sorted by person; mark what's bought so nothing gets bought twice.
- **Non-goals:** accounts, sharing, reminders, birthdays, shopping links, budgets.
- **Anti-goals:** anything that slows capture (forms, required fields, sign-in); losing the list; the wife seeing her own ideas on a shared screen (so: no sharing).

## Approaches considered

1. **Phone-only web app, saved on the device (picked).** Free, private, no sign-in, works offline, add to the home screen like an app. Risk: the list lives on one phone, so it has a "Send me a copy" backup and asks the browser to keep its storage.
2. Web app with an account and a database. Syncs across devices, but needs sign-in and a database slot (none free), and the owner said it's just him.
3. A Claude artifact page. Lives inside Claude; the mic is unreliable there and it's slower to open than a home-screen app.

## How it works

- **Talk:** one big wrapped-box button, "Tell me an idea". On iPhone it opens the keyboard and points to the keyboard's mic (Apple dictation is the one that always works in home-screen web apps; lesson from TwoFold). Elsewhere it uses the browser's speech recognition when available, with typing as the fallback.
- **Auto-file:** if the words contain a person's name (or "my wife" / "wife" when one person is marked Wife), the idea is filed to them. Otherwise "Not sure yet", or tap a person.
- **Stamp:** every idea saves its date and time ("Fri, Dec 26 · 9:14 PM"). A dollar amount ("$60", "60 bucks") shows as a price tag.
- **People:** name plus who they are (Kid, Wife, Friend, Family). Across the top with a count each; tap to filter.
- **Got it:** marks it bought with the date, drops it to the bottom crossed off.
- **Edit / delete** any idea; delete has undo.
- **Backup:** "Send me a copy" (share sheet: Notes, Messages, email), save and load a backup file.
- **Storage:** `localStorage` on the device, `navigator.storage.persist()` requested. Home-screen web apps on iPhone aren't subject to Safari's 7-day storage clean-up.
- **Offline:** a small service worker caches the app.

## Design concept

The closet where parents hide the presents: rolls of wrapping paper standing in the corner. Every person gets their own roll, a wrapping-paper pattern drawn in code (raspberry polka dot, spruce candy stripe, mustard confetti, cobalt gingham, mint chevron, plum argyle), and that paper follows them everywhere: their tab, the band at the top when you're looking at their list, the edge of each of their ideas. The talk button is a gift box seen from above, ribbon crossed and tied. Hairline rules instead of cards and shadows.

- **Type:** Shrikhand (wordmark, people's names; retro gift-shop lettering) and Sofia Sans (everything else).
- **Colour:** cool tissue #F4F2F7, ink #22202A, ribbon raspberry #E2304A, plus each roll's own colours. Not a cream-paper look.
- Checked against the "already used" list in `CLAUDE.md`: no repeated fonts, palettes or motifs (no hang tags, slips, stamps, receipts, mono labels).

## Left to the builder

Exact layout spacing, animation, wording of empty states, icons (drawn inline as SVG).
