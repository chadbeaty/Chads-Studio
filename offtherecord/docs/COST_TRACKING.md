# Cost tracking

Target: **$0 additional recurring cost.** Current: **$0.00 / month.**

| Service | Used for | Plan | Cost | Limits that matter |
| --- | --- | --- | --- | --- |
| Vercel | Hosting the site and API routes | Hobby (team "AI Toolbox", existing) | $0 | 100 GB bandwidth/mo; daily deploy cap shared with the other apps (the `ignoreCommand` only builds when `offtherecord/` changes) |
| Supabase | Accounts, server-checked scores, community, admin | Free (not connected yet) | $0 | 2 active projects per org (both in use), 500 MB database, 50k monthly active users, pauses after a week idle |
| Google Fonts via `next/font` | Bodoni Moda, Rethink Sans, Courier Prime | Self-hosted at build | $0 | none |
| GitHub Actions | CI | Public repo | $0 | none practical |
| AI | Nothing | Off | $0 | Not built. Would need the owner's approval first. |

## What would cost money, and when
- **Supabase Pro ($25/month):** only if we need a third active project at once, more than 500 MB, or no idle pausing.
  Alternative at $0: pause another project (as done for Aged Takes and the Gamer Bat marketplace).
- **Email for sign-ups:** Supabase's built-in email sends ~2/hour. With confirmation off, sign-up works without it.
  Custom SMTP (for example Resend free tier, 3,000/month) is $0 but needs a domain.
- **A custom domain:** ~$10–15/year if wanted. Not needed.
- **AI scenario help (future):** would be pay-per-use; to be quoted and approved before anything is switched on.

No paid service has been switched on.
