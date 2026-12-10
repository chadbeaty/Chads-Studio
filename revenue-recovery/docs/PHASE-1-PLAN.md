# Revenue recovery platform — Phase 1 plan (Omaha launch)

Status: **waiting for the owner's review.** No application code yet. Research date: 2026-12-10.
Working name for the folder is `revenue-recovery/` until a brand is picked (section 2).

Market change (owner, 2026-12-10): launch in **Omaha–Council Bluffs** instead of Chicagoland.
Nothing had been built for Chicago, so nothing needs undoing. What changed: the competitor research
(Chicago → Omaha), the industry ranking, the local SEO and outreach plan, and the market model in the
architecture (markets are now configuration, Omaha is just the first row).

---

## 0. The short version

1. **The idea is sound, the category is crowded.** At least a dozen AI receptionist vendors already have
   "Omaha" pages, from $49/month DIY tools to $2,997/month done-for-you. "AI" is not a differentiator.
   The leak audit, done-for-you setup, local proof and à-la-carte plugs that connect are.
2. **There is a direct local competitor.** Omaha Voice AI is founder-led, Omaha-based, roofing-first,
   $797–$2,997/month plus $1,500–$3,500 setup, and already offers "first 3 roofers get setup waived."
   We should not walk into roofing with the same pitch. We win on price band ($297–$597), breadth
   (the whole customer journey, not only the phone) and the audit.
3. **Lead with plumbing + HVAC independents and roofing**, in that order of priority, not roofing alone.
   Plumbing/HVAC is year-round in Omaha (heat and cooling), has emergency calls where a missed call is a
   lost job, and the big franchises that dominate search are not our buyers, the independents are.
   Roofing is the bigger ticket but seasonal and contested; pitch it January–March, before storm season.
4. **The $50/month budget works until the first client, then GoHighLevel starts at $97.** Two traps:
   Vercel's free Hobby plan doesn't allow commercial use (a business site needs Pro, $20/month), and the
   Supabase free plan is already full (Gapper + TwoFold use both free slots).
5. **GoHighLevel is a good engine but not a complete API.** Contacts, pipelines, messages, calendars,
   forms, Voice AI call logs and webhooks are reachable. Building workflows and sending review requests
   are not. We run the "plugs" as GoHighLevel workflows from a template (a snapshot) and switch them
   from our app with tags.
6. **The website won't sell this by itself, at least not in the first six months.** Three paying clients
   will come from audits sent to specific businesses, phone calls, in-person visits and referrals.
   The site's job is to make those conversations credible.

Decisions needed from the owner are listed at the end (section 11).

---

## 1. Recommended business positioning

**For** owner-run home-service businesses in the Omaha metro (5–50 staff) that already get leads but
lose them between the first ring and the second job.

**We are** a revenue recovery company: we find where a business is losing customers, prove it with an
audit, and plug each leak with a done-for-you system that we install, run and report on.

**Unlike** AI receptionist apps (cheap but DIY, phone only) and marketing agencies (sell more leads on
retainers), we start with the leaks a business already has, fix one at a time, and show recovered
jobs in plain numbers every month.

Core line: **STOP LOSING CUSTOMERS. PLUG YOUR REVENUE LEAKS.**

What I'd change from the brief:

- **Don't lead with "AI."** Every competitor does. Lead with the leak and the job saved. AI is how, not what.
- **Don't promise "more revenue."** Promise to measure what was missed and what came back. Report the
  number the system can prove (missed calls answered, replies sent in under a minute, estimates chased,
  reviews requested), and show revenue only as an estimate built from the owner's own job value.
- **"More leads doesn't fix it" isn't true for everyone.** A business with few leads has little to leak.
  Target businesses with real volume: running ads, 50+ Google reviews, or several trucks.
- **"Look established" has to be earned.** The design can look like a serious company on day one.
  Credibility comes from a named founder, a real local presence, published prices and, soon, three real
  case studies. No invented logos, stats or testimonials anywhere.

---

## 2. Three brand directions (not final)

All three are geography-free. Domain checks below are registry lookups on 2026-12-10 (Vercel), not
reservations. No trademark search has been done yet; that comes before buying anything.

| | A. **Holdwater** (recommended) | B. **Gasket** | C. **Tightline** |
|---|---|---|---|
| Idea | A business should hold water. Inverts "doesn't hold water." Fits the bucket story directly. | The small part that stops the leak. Industrial, mechanical, trade-friendly. | A taut, efficient line from first call to repeat job. |
| Logo direction | A vessel drawn as a cross-section with one plugged hole; wordmark in a heavy grotesk. | A ring with one notch; mark doubles as the "plug" in illustrations. | A single line that pulls tight between two points. |
| Voice | Calm, exact, a little dry. "Your business doesn't hold water. Yet." | Blunt, shop-floor. | Precise, sales-ops. |
| Visual system | Engineering cross-sections, flow lines, a "held" meter. | Machined parts, seals, safety orange. | Lines, tension, routes. |
| Available domains | getholdwater.com, holdwaterhq.com (holdwater.com/.co/.ai taken) | usegasket.com (others taken) | tightlinehq.com (others taken) |
| Risk | Prefixed .com. No conflicting company found in a quick search. | "Gasket" is a common product word; harder to own in search. | Fishing term; weaker link to leaks. |

My pick: **Holdwater**. It tells the whole story in one word and gives the design one strong picture.
The rest of this plan uses it as a placeholder only.

---

## 3. Competitor analysis (Omaha)

Evidence is from each company's own pages read on 2026-12-10, unless noted. Vendor claims are
self-reported. Prices are published prices only; nothing is guessed.

### 3a. Omaha-based

| Company | What they sell | Published price | Strengths | Weaknesses / gaps |
|---|---|---|---|---|
| **Omaha Voice AI** ([site](https://omahavoiceai.com/), [pricing](https://omahavoiceai.com/pricing)) | AI receptionist, roofing-first; vertical pages for HVAC, plumbing, landscaping | $797 / $1,297 / $2,997 per month; setup $1,500–$3,500; overage $0.40–0.45/min; winter rates; 3-month minimum | Founder ran an Omaha home-service business 2016–2023; live demo line; missed-call audit; revenue slider; 30-day booking guarantee; niche copy | Expensive for a 5-truck shop; phone only; no named clients yet; 3-month minimum. **Most direct competitor.** |
| **Heartland AI** ([site](https://heartlandai.net/)) | General small-business AI workflows | "from $500/month" | Local, simple offer, 30-day guarantee | No industry focus, no proof, emoji-led generic page |
| **WaveHello** ([site](https://wavehello.ai/)) | Websites, ads, SEO, AI website assistants | None | Clean, local, full marketing menu | Generic; automation is a side line |
| **Up North Media** ([AI page](https://upnorthmedia.co/services/ai-automation-tools)) | Web, SEO, AI consulting; HVAC, roofing, plumbing pages | None ("after understanding requirements") | Real Omaha office (1402 Jones St), broad skills | Keyword-stuffed "Omaha" copy, repeated testimonial block |
| **Ambs Call Center** ([Omaha page](https://www.ambscallcenter.com/company/locations/nebraska/omaha/)) | Live answering service (since 1932), now AI receptionist too | Not on page | Long history, human agents | Michigan/Florida based; templated city page; per-call economics |

### 3b. National companies selling into Omaha with Omaha pages

| Company | What they sell | Published price | Notes |
|---|---|---|---|
| **Lithium Marketing** ([Omaha page](https://lithiumseo.com/omaha-nebraska-ai-systems/)) | Managed AI receptionist, SEO, ads (Portland, OR) | AI receptionist **$179/month**, no setup, no contract; web design ~$5,000; local SEO $1,300–3,000/month | Best-built Omaha page in the set: cites Census and Google Ads data. Price anchor for "done-for-you receptionist." |
| **GoAccel** ([Omaha page](https://goaccel.ai/ai-powered-digital-marketing-and-automation-agency-near-omaha-ne/)) | Full growth stack: CRM, reviews, AI answering, SEO, ads | Not on page | Closest to our "connected system," but keyword-stuffed and unproven |
| **Kania Media** ([Omaha page](https://kaniamedia.com/locations/ai-marketing-agency-omaha)) | AI marketing agency | Budget bands $2k–$12k/month in form | Big-brand logo wall; templated city page |
| **Agent Architects** ([Omaha page](https://agentarchitects.io/omaha-ne-ai-agency/)) | AI consulting and agents | Not on page | Unsourced "70% efficiency" stats; templated |
| **AutomateNexus** ([Omaha page](https://automatenexus.com/locations/nebraska/omaha)) | Custom automation builds (Seattle) | Build from **$7,500** one-time, then $30–150/month AI costs | Client owns everything; audit, ROI calculators. Different model (project, not subscription). |
| **Hexxen** ([Omaha page](https://hexxen.com/local-seo-for-home-services-companies/omaha-ne/)) | Local SEO for home services (St. Louis) | None | Same city template across many cities |
| **Nuvaris AI** ([Omaha page](https://www.nuvarisai.com/ai-receptionist-omaha-ne.html)) | AI receptionist | ~$1,500/month + setup | Page still mentions Miami/Clearwater; Florida phone number |
| **Scorpion** ([Omaha case study](https://www.scorpion.co/home-services/insights/blog/topics/lead-management/how-scorpion-convert-helped-a-nebraska-plumbing-/)) | Home-service marketing + "Convert" missed-call follow-up | Not public | Has a real Omaha plumbing case study (PlumbRite). Proves the missed-call pitch works here. |
| **DIY AI receptionists with Omaha pages**: AgentZap ($109/month flat), Ovox ($197/month), Azeila (from $49/month) | Self-serve AI answering | As listed | From search-result snippets ([AgentZap](https://agentzap.ai/locations/us/nebraska), [Ovox](https://ovox.ai/area-codes/402/), [Azeila](https://azeila.com/ai-receptionist/omaha)); Ovox's Omaha city page now returns 404 |

### 3c. National platforms the target customer already sees

| Company | Published price | Notes |
|---|---|---|
| **Rosie** ([pricing](https://www.heyrosie.com/pricing)) | $49 / $149 / $299 per month (250 / 1,000 / 2,000 minutes) | Cheap, good self-serve |
| **Goodcall** ([pricing](https://www.goodcall.com/pricing)) | $79 / $129 / $299 per month, billed per unique caller | Predictable bills, no industry focus |
| **Smith.ai** ([pricing](https://www.smith.ai/pricing)) | Human answering $300 (30 calls) / $810 / $2,100 per month + per-call add-ons | The "real person" anchor |
| **Podium** ([pricing](https://www.podium.com/pricing)) | Sales-gated; third-party reports cite ~$399–$599/month | Reviews of cancellation trouble and billing after cancel ([Capterra](https://www.capterra.com/p/164285/Podium/reviews/), [BBB](https://www.bbb.org/us/ut/lehi/profile/computer-software-developers/podium-1166-90023083/complaints)) — a reason to promise month-to-month and easy cancel |
| **JobNimbus**, **Housecall Pro**, **Jobber** | $29–$299+/month (varies) | Field-service and roofing CRMs that bundle texting and marketing. We integrate with them, we don't replace them. |

### 3d. What the research says about how to win

- **Price gap:** DIY tools sit at $49–$199. Done-for-you local options start at $500–$797. **Done-for-you at
  $297–$597** is open, and the owner's $300–$600 target lands in it.
- **Nobody audits the whole journey.** Omaha Voice AI audits missed calls. AutomateNexus audits
  "automation." No one shows a business owner every leak (calls, forms, reply speed, estimates, no-shows,
  reviews, repeat business) on one page with evidence. That's our door-opener.
- **Proof is thin everywhere.** Unsourced stats, anonymous testimonials, out-of-town logos. Three real
  Omaha case studies with the owner's name and numbers would beat every page in this list.
- **City-template pages are everywhere** ("Omaha, NE" pasted into headings). A genuinely useful Omaha
  page with local data and real examples stands out to people and to Google.
- **Contracts and cancellation are a known pain** (Podium reviews, Omaha Voice AI's 3-month minimum).
  Month-to-month, cancel by email, is a selling point.

---

## 4. Omaha market and industry ranking

### 4a. Market facts

- Employer businesses in the Omaha–Council Bluffs metro, 2024 annual average (BLS QCEW, private sector,
  area C3654, [data file](https://data.bls.gov/cew/data/api/2024/a/area/C3654.csv)). Employer counts
  exclude one-person operators, so the real number of businesses is higher.

| Industry (NAICS) | Employer locations | Notes |
|---|---|---|
| Roofing (23816) | 164 (125 residential) | |
| Plumbing + HVAC (23822) | 394 (292 residential) | One NAICS code; many Omaha shops do both |
| Landscaping (56173) | 476 | |
| Janitorial / cleaning (56172) | 288 | Includes commercial janitorial, not only home cleaning |
| Residential remodelers (236118) | 416 | |
| New single-family builders (236115) | 202 | |

- **Weather:** Omaha has hail-driven roofing spikes. Verisk's 2026 report says roof losses kept rising even
  as claims fell ([Verisk](https://www.verisk.com/company/newsroom/roofing-reality-check-risk-is-rising-even-in-quiet-storm-years2/));
  local outlets cover storm-season roofing rushes ([WOWT, Mar 2026](https://www.wowt.com/2026/03/06/severe-weather-could-mean-higher-out-of-pocket-costs-omaha-homeowners-needing-roof-repairs/)).
  Out-of-state storm chasers arrive after big events.
- **Typical job values (rough):** asphalt roof replacement in Omaha is commonly quoted around $8,000–$12,000;
  a furnace + AC replacement around $6,000–$12,000. Sources are mostly cost-calculator sites that disagree,
  so treat these as planning ranges only. The calculator always uses the owner's own numbers.
- **Licensing data we can use for prospect lists:** every contractor working in Nebraska must register with
  the Nebraska Department of Labor, with a public search ([NDOL](https://dol.nebraska.gov/LaborStandards/Contractors));
  Iowa contractors register with DIAL ([Iowa DIAL](https://dial.iowa.gov/licenses/building/contractors)).
  Omaha also licenses roofers and plumbers at the city level.
- **Call recording:** Nebraska (Neb. Rev. Stat. 86-290) and Iowa (Iowa Code 808B.2) are one-party consent
  states ([RCFP Nebraska](https://www.rcfp.org/reporters-recording-guide/nebraska/), [RCFP Iowa](https://www.rcfp.org/reporters-recording-guide/iowa/)).
  Easier than Illinois (all-party), but the AI receptionist will still announce recording, because callers
  can be in other states.
- **Search results are franchise-heavy in plumbing, HVAC and cleaning** (One Hour, Aire Serv, Benjamin
  Franklin, Mr. Rooter, Roto-Rooter, Merry Maids, Molly Maid, The Maids). Franchises have corporate call
  centers and tools; they are not buyers. **Independents are.**

### 4b. Ranking (1 = weak, 5 = strong)

| | Job value | Cost of a missed call | Ability to pay $300–600 | Competition for this buyer | Year-round demand | **Verdict** |
|---|---|---|---|---|---|---|
| **Plumbing + HVAC (independents)** | 4 | 5 (emergencies: they call the next number) | 4 | 3 (franchises dominate search, Scorpion, AI apps) | 5 | **Start here** |
| **Roofing** | 5 | 5 (storm-day call floods) | 5 | 2 (Omaha Voice AI targets them directly; JobNimbus sells marketing) | 2 (winter is quiet) | **Start here, timed for Jan–Mar** |
| General contractors / remodelers | 5 | 3 | 4 | 3 | 3 | Later; estimate follow-up is the leak; fits Complete |
| Landscaping | 2–3 (design/build higher) | 3 | 2–3 | 3 | 1 (winter, unless snow removal) | Later; estimate follow-up + seasonal re-booking |
| Cleaning (residential) | 2 | 3 | 2 | 3 (franchises) | 5 | Last; price-sensitive at $300+ |

Why not roofing alone, as the brief ordered: roofing has the best ticket, but it is seasonal, it has a
local competitor already pitching exactly this, and storm-season roofers are too busy to onboard. Plumbing
and HVAC give steady monthly revenue and year-round case studies.

**What isn't measured yet:** website quality, booking tools, review counts and reply speed for real Omaha
businesses. The first job of the audit engine (Phase 3, week 1) is to scan about 300 independent
businesses across the six industries and score them. That data will confirm or change this ranking.

---

## 5. Recommended MVP architecture

```
                    ┌──────────────────────────── Vercel (Pro) ────────────────────────────┐
 Visitors ───────▶  │ Next.js (App Router, TypeScript, Tailwind)                            │
                    │  • Marketing pages: static, built from content files per market       │
                    │  • /audit  /calculator  /demos  /book   (server actions)               │
                    │  • /admin  (owner only)        • /app  (customer portal, later)       │
                    │  • Route handlers: /api/webhooks/ghl  /api/webhooks/stripe  /api/cron │
                    │  • lib/crm  ← one interface, three adapters: Simulated | GHL | (other) │
                    └────────┬───────────────┬───────────────┬───────────────┬──────────────┘
                             │               │               │               │
                    Supabase (Postgres,   Resend          GoHighLevel     Google APIs
                    Auth, RLS, Storage)   (report and     API v2 +        (PageSpeed: free;
                    prospects, audits,    alert emails)   webhooks        Places: free monthly cap)
                    markets, tenants                       (Phase 4)
```

Key choices and why:

- **Next.js + TypeScript + Tailwind on Vercel.** Fits what's already in this repo and the owner's accounts.
- **Vercel Pro ($20/month) once the site goes public.** Vercel's terms limit Hobby to personal,
  non-commercial use ([terms](https://vercel.com/terms), [fair use](https://vercel.com/docs/limits/fair-use-guidelines)).
  Build and preview on Hobby, upgrade the day it's a live business site.
- **Supabase** for the database, admin login, customer login later, row-level security and stored reports.
- **The audit runs on plain server code, not a headless browser.** Fetch the site's HTML (with a timeout and
  a polite user agent), parse it, call Google PageSpeed Insights (free) for mobile speed and usability, and
  optionally Google Places for review count and rating (inside the free monthly cap). A rules engine turns
  that into findings. An AI write-up is optional and off by default.
- **One integration layer (`lib/crm`).** Every screen talks to an interface like `crm.contacts.list()`,
  `crm.messages.send()`, `crm.metrics.daily()`. The simulated adapter powers demos now; the GoHighLevel
  adapter arrives in Phase 4; another CRM could be added later without touching screens.
- **Secrets stay on the server.** GoHighLevel tokens are stored encrypted (Supabase Vault), read only by
  server code, never sent to the browser, never in the repo.

### Markets are configuration (expansion without rebuilding)

- A `markets` table and a `content/markets/<slug>/` folder hold everything local: name, states, service
  areas (Omaha, Council Bluffs, Bellevue, Papillion, La Vista, Gretna, Elkhorn…), time zone, area codes,
  local facts **with sources**, which industries are live, Google Business Profile link, and structured-data
  `areaServed`.
- Routes are generated from it: `/omaha` (market hub) and `/omaha/roofing`, `/omaha/hvac`, `/omaha/plumbing`…
  A market or page only goes live (and into the sitemap) when its content is complete; until then it is
  `noindex`. That rule is what stops thin pages.
- Adding Lincoln, Des Moines, Kansas City or Chicago later = add a row and a content folder. No code change.
- The brand, home page, solutions, pricing and demos stay national. "Now serving the Omaha metro" appears
  as a market line, not baked into the brand.
- Suburbs get a section on the Omaha hub, not their own pages, unless we have real local content for them
  (a client there, a local fact). No "Bellevue AI receptionist" clones.

---

## 6. GoHighLevel integration feasibility

Sources: [pricing page](https://www.gohighlevel.com/pricing), [API docs index](https://marketplace.gohighlevel.com/docs/llms.txt),
[Private Integration Tokens](https://marketplace.gohighlevel.com/docs/Authorization/PrivateIntegrationsToken/),
[OAuth](https://marketplace.gohighlevel.com/docs/Authorization/OAuth2.0.md), [rate limits](https://marketplace.gohighlevel.com/docs/other/rate-limits.md),
[webhooks](https://marketplace.gohighlevel.com/docs/webhook/WebhookIntegrationGuide.md),
[AI pricing](https://help.gohighlevel.com/support/solutions/articles/155000006652-ai-product-pricing),
[phone pricing](https://help.gohighlevel.com/en/support/solutions/articles/48001223556),
[A2P fees](https://help.gohighlevel.com/support/solutions/articles/155000005200).

### Plans (from the official pricing page)

| Plan | Price | What matters for us |
|---|---|---|
| Starter | $97/month | 3 sub-accounts (one is ours, so 2 clients). **API access not listed on the card.** |
| Unlimited | $297/month | Unlimited sub-accounts, "Basic API access", white-label desktop app, rebilling usage at cost |
| Founder (also called Pro / SaaS Pro) | $497/month | SaaS mode: resell with markup, auto-create client accounts, rebill SMS/email with markup |
| Add-ons | per sub-account | AI Employee $50 (Growth) or $97 (Unlimited) per month; white-label mobile app $497/month; branded client portal app $49/month |

14-day free trial on any plan; month-to-month.

**Important:** whether Starter can use the API (Private Integration Tokens) isn't stated. Test it in the
trial. If it can't, the real starting price for our design is **$297/month**, which is still fine once two
clients pay.

### What the API can and can't do

| Need | Through the API? | Plan |
|---|---|---|
| Create a client sub-account | Yes (`POST /locations/`, agency token) | Verify tier |
| Contacts, tags, custom fields | Yes | |
| Pipelines and opportunities | Yes (`/opportunities/…`) | |
| Send and read SMS / conversations | Yes (`/conversations/messages`) | |
| Calendars, free slots, appointments | Yes (`/calendars/…`) | |
| Form and survey submissions | Yes (`/forms/submissions`, `/surveys/submissions`) | |
| Put a contact into a workflow | Yes (`POST /contacts/{id}/workflow/{workflowId}`) | |
| **Create or edit workflows** (e.g. missed-call text-back logic) | **No endpoint found** | Built in the UI, shipped as a snapshot |
| Voice AI agents and their call logs | Yes (`/voice-ai/agents`, `/voice-ai/dashboard/call-logs`) | |
| Ordinary (non-AI) call logs | **Not found** | Use webhooks/events or the GHL UI |
| **Send review requests / read reviews** | **No endpoint found** | Trigger a review workflow by tag |
| SaaS mode, rebilling | Yes (`/saas/…`) | Founder plan |
| Webhooks | Yes: ContactCreate, InboundMessage, OutboundMessage, AppointmentCreate, OpportunityStageUpdate, VoiceAiCallEnd and more | Needs a marketplace app |

- **Auth:** start with a sub-account **Private Integration Token** per client (simple, scoped, rotate every 90
  days). Move to a private **marketplace OAuth app** when we need webhooks across all clients (tokens last
  ~24 hours, refresh tokens a year).
- **Rate limits:** 100 requests per 10 seconds and 200,000 per day, per app per sub-account. Plenty.
- **Webhook security:** each delivery is signed (`X-GHL-Signature`, Ed25519). **GoHighLevel rotates its
  signing key on 2026-12-21**; our handler must accept both the current and new public keys during the switch.
- **Up to 12 retries;** our handler must be idempotent (store each event once).

### How the "plugs" work in practice

1. Build each plug once as a GoHighLevel workflow in our own sub-account: missed-call text-back, web-lead
   instant reply, estimate follow-up (day 1/3/7/14), appointment reminders, review request (to every
   customer, never filtered by happiness: review gating breaks Google's and the FTC's rules), win-back.
2. Save them as one **snapshot** ("Holdwater Standard v1") and load it into each new client sub-account.
3. Each workflow starts only if the contact or location has a tag such as `hw-plug-missed-call`. Our app
   turns plugs on and off by setting tags and custom values through the API. One snapshot, à-la-carte plugs.
4. Webhooks feed our database; our portal and monthly report show what each plug did.

### What the client actually logs into

Owner's goal: clients never see a generic GoHighLevel dashboard. Honest recommendation:

- **Reports, settings, plug switches, billing:** our own branded portal (Phase 4–5).
- **Replying to texts day to day:** at first, GoHighLevel's free LeadConnector mobile app or the white-label
  desktop app (included on Unlimited, on our own domain). Rebuilding a two-way inbox is weeks of work for
  little gain at 3 clients. Revisit at 10+ clients.

### Usage costs per client (passed through or built into price)

- SMS ≈ $0.0075 per segment + carrier fees (~$0.0025–0.005); calls ≈ $0.0085–0.018/min (sources disagree; check in the trial).
- A2P 10DLC texting registration per client: one-time fee plus a small monthly campaign fee; approval can take
  days to weeks. Plan onboarding around it.
- Voice AI: about $0.045/min engine + $0.015/min standard voice + AI tokens + phone minutes, or the $97/month
  AI Employee Unlimited per sub-account (phone minutes still billed).
- Rough cost per client: Starter-type plugs **$15–40/month**; with Voice AI **$110–170/month**.

### Pricing changes and API gaps are the main GoHighLevel risks

Voice AI pricing changed in May 2026. Workflows and reviews have no API. Support complaints are common in
agency forums. That is why everything goes through `lib/crm`, and why the snapshot is versioned in our repo docs.

---

## 7. Monthly operating costs

### Before the first paying client

| Item | Monthly | Why |
|---|---|---|
| Vercel Pro | **$20** | Required for a commercial site |
| Supabase | **$0 or $25** | Free plan allows 2 active projects per account ([docs](https://supabase.com/docs/guides/platform/billing-on-supabase)); Gapper and TwoFold use both. Options: pause one (as was done for Aged Takes and Gamer Bat), or a new org on Pro ($25 incl. one small database). |
| Resend | $0 | Free: 3,000 emails/month, 100/day |
| Domain | ~$1–2 | ~$12–25/year for a .com |
| Google PageSpeed API | $0 | Free with a key |
| Google Places API (reviews in audit) | $0 | Inside the free monthly cap at our volume; capped in code |
| AI write-ups for audits | $0–5 | Optional, off by default |
| Stripe | $0 | 2.9% + 30¢ per payment only |
| GoHighLevel | $0 | Don't start the trial until a client is close |
| **Total** | **$21–52** | Under $50 if we pause a Supabase project or stay free on one slot |

Optional: business email on the domain (Google Workspace ~$7/month) for outreach credibility. Cold outreach
should go from a separate sending domain so the main domain's reputation stays clean.

### At client 1–3

- GoHighLevel Starter $97 (if the trial proves API access works) or Unlimited $297.
- Per-client usage ~$15–170 (above), mostly passed through.
- At 3 clients on Growth ($597), revenue ≈ $1,791/month against ≈ $400–600/month of costs.

---

## 8. Database schema (Supabase / Postgres)

Two zones: **internal** (our sales system, owner/admin only) and **tenant** (each client's data, isolated by
row-level security). All tables have `id uuid`, `created_at`, `updated_at`.

### Configuration (public read where published)

- `markets` — slug, name, states[], timezone, area_codes[], service_areas jsonb, local_facts jsonb (each fact with source URL), gbp_url, is_live
- `industries` — slug, name, default_job_value, seasonality jsonb, is_live
- `market_pages` — market_id, industry_id (nullable for the hub), slug, title, meta jsonb, sections jsonb, published_at
- `products` — slug, name, leak_type, ghl_tag, price_monthly, setup_fee, is_active
- `packages`, `package_products` — Starter / Growth / Complete

### Internal sales (admin only)

- `prospects` — business_name, website_url, phone, email, industry_id, market_id, source, utm jsonb, is_franchise, status (new → audited → contacted → demo → won/lost), consent jsonb
- `audits` — prospect_id, url, status (queued/running/done/failed), score, evidence jsonb (raw fetched facts), public_token (for the shareable report link), emailed_at, report_version
- `audit_findings` — audit_id, check_key, category, **kind** (`verified` | `potential` | `recommendation` | `could_not_check`), severity, title, evidence jsonb, why_it_matters, product_id
- `calculator_runs` — prospect_id (nullable), inputs jsonb, outputs jsonb
- `demo_requests` — prospect_id, interests (product ids), preferred_times, notes, status
- `deals` — prospect_id, stage, monthly_value, setup_value, products, next_step_at
- `activities` — subject (prospect/deal/org), kind (call/email/text/visit/note), body, occurred_at, created_by
- `campaigns` — market_id, industry_id, channel, name, started_at (keeps outreach per market)
- `onboarding_steps` — org_id, step_key (A2P submitted, number ported, snapshot loaded, test call passed…), status, due_at
- `admin_users` — user_id, role

### Tenant (customer portal, Phase 4–5)

- `organizations` — name, market_id, industry_id, ghl_location_id, stripe_customer_id, status
- `organization_members` — org_id, user_id, role (owner/staff)
- `integration_credentials` — org_id, provider, vault_secret_id, scopes, expires_at. **No client policy at all**: only server code with the service key reads it.
- `plug_settings` — org_id, product_id, enabled, config jsonb
- `crm_events` — org_id, provider, event_type, external_id (unique, for idempotency), payload jsonb, signature_ok, received_at
- `leads`, `conversations`, `appointments`, `calls` — slim copies of CRM records for reporting (org_id, external_id, key fields, synced_at)
- `metrics_daily` — org_id, date, missed_calls, missed_calls_answered_by_text, median_reply_seconds, estimates_chased, appointments_booked, no_shows, reviews_requested, est_revenue_recovered
- `subscriptions` — org_id, stripe_subscription_id, status, items jsonb

### Isolation rules

- Every tenant table has `org_id` and the policy: allowed only if `org_id` is in the user's `organization_members` rows.
- Admin access through a `is_admin()` security-definer function.
- A database test (as in `twofold/tests/db/rls.test.ts`) signs in as two different clients and proves neither can read the other's rows.

---

## 9. MVP priorities

**Must (Phase 2–3)**
1. Design system and homepage (the leak story, section 10 of the design plan).
2. Core pages: How it works, Solutions (+ one page per plug), Industries, Pricing, About, Contact, Book a demo.
3. Omaha hub + **plumbing, HVAC and roofing** pages with real local content.
4. **Revenue Leak Audit v1** with verified / potential / couldn't-check labels, emailed report, shareable link.
5. **Bulk audit in admin**: paste or import a list of prospects, audit them all, sort by biggest leaks. This is the outreach engine.
6. **Revenue Leak Calculator** (owner's own numbers, labeled estimate, can attach to an audit).
7. Lead capture → Supabase + email alert to the owner.
8. Admin dashboard: prospects, audits, demo requests, deals, activity notes, interests, onboarding checklist.
9. Three demos, labeled "Simulation": missed-call text-back, AI receptionist, estimate follow-up.
10. SEO basics: metadata, structured data (Organization, Service, LocalBusiness only where true), sitemap, robots.txt, fast pages.

**Should (late Phase 3)**: the other four demos (lead capture, reminders, review requests, pipeline); landscaping, cleaning and GC pages; PDF version of the report.

**Could (Phase 4)**: Stripe checkout for plugs/packages; customer portal skeleton (login, monthly report).

**Not yet**: our own two-way inbox, our own voice AI, pages for markets beyond Omaha.

### Proposed packages and prices (to confirm with the first prospects)

| | Starter | Growth | Complete |
|---|---|---|---|
| Monthly | **$297** | **$597** | **$1,197** |
| Setup | $497 | $997 | $2,500 |
| Includes | Missed-call text-back, web lead instant reply, basic follow-up | Starter + AI receptionist, pipeline, appointment reminders, review requests | Growth + website/landing pages, win-back campaigns, advanced reporting |

Single plugs: missed-call text-back $149, estimate follow-up $149, review requests $99, appointment reminders
$99, AI receptionist $299 (per month). Month-to-month, cancel by email. Usage included up to a fair limit.

Founding-client offer (first 3 per industry): setup waived, a written promise that if the system shows no
recovered leads in the first 30 days, month two is free, and permission to publish a named case study.
(Omaha Voice AI offers a similar setup waiver to roofers, which is another reason to lead with plumbing/HVAC.)

Why these prices: they sit above DIY apps ($49–$299) because we install, run and report; below the local
done-for-you competitor ($797+); and they match the owner's $300–$600 target. Per-client costs (section 6)
leave healthy margin.

---

## 10. Roadmap and customer acquisition

### Build roadmap

| Phase | When (target) | What |
|---|---|---|
| 1. Research and architecture | Now | This document. Owner decisions. |
| 2. Design | ~1–2 weeks after approval | Brand, design system, homepage, page structure, responsive build of the marketing site |
| 3. MVP | ~3–4 weeks | Audit + bulk audit, calculator, lead capture, admin, demos, Omaha pages, Supabase |
| Outreach starts | During Phase 3 (target mid-January 2027) | Before storm season and the spring HVAC rush |
| 4. Integrations | When the first client says yes | GoHighLevel trial → snapshot → first client live; webhooks; Stripe |
| 5. Launch hardening | After client 1 | Security review, RLS tests, mobile tests, SEO, operating guide for the owner |

Target: **three paying Omaha clients by the end of March 2027.** That's a goal, not a forecast.

### How the first three clients come in

1. **Build the list.** Nebraska DOL and Iowa DIAL contractor registrations + Google Maps for the target
   industries. Drop franchises. Keep businesses with real volume (ads, 50+ reviews, several trucks).
2. **Audit them in bulk** with our own tool. Sort by biggest, most visible leaks.
3. **Verify the top 30 by hand.** Call after hours once and note what happens; submit their web form once,
   honestly signed ("testing response time for a free report"), and time the reply. This is the evidence no
   competitor shows.
4. **Send a personal report** (link + short screen-recorded walkthrough) and follow up by phone. Then visit.
   Omaha business is relationship-driven; in person beats email.
5. **Networking:** Greater Omaha Chamber; Metro Omaha Builders Association (associate membership; founded
   1946, members build most new homes in the metro); local BNI-style referral groups. Trade groups for
   roofing/plumbing/HVAC in Nebraska weren't confirmed in research yet; check before joining.
6. **Referral partners:** roofing and HVAC supply-house branch managers, insurance agents, bookkeepers who
   serve trades, web designers who don't do automation. Offer a referral fee.
7. **Paid ads, carefully:** only after the audit page converts. Small tests ($10–15/day) on Google for
   "AI receptionist Omaha"-type searches (expect low volume) and Meta audiences of Omaha business owners.
   Stop anything that hasn't produced a booked call in two weeks.
8. **Google organic:** the Omaha pages and solution pages start the long game. Expect little from SEO in
   the first six months. **Google Business Profile** only with a real Omaha-area address where we meet
   clients; Google suspends virtual-office listings.
9. **Timing:** roofers January–March (before hail season), HVAC in the spring and fall shoulder seasons,
   plumbers any time.

### Local SEO plan

- Target searches (examples from the brief): AI receptionist Omaha; missed call text back Omaha; AI automation
  for small businesses Omaha; roofing company automation Omaha; HVAC automation Omaha; contractor lead
  follow-up automation Omaha; small business CRM automation Omaha; automated appointment scheduling Omaha.
- No search-volume data has been pulled yet (Semrush/Ahrefs connectors exist but need a paid plan or credits).
  Volumes for these are likely small; the value is high intent, not traffic.
- Pages: `/omaha` hub (service areas, local data with sources, how the audit works locally, real clients once
  we have them) and `/omaha/{plumbing, hvac, roofing}` first; landscaping, cleaning, GC later. Each page
  carries something a template can't: local data, the trade's real leak math, an Omaha example.
- National solution pages (`/solutions/missed-call-text-back`, `/solutions/ai-receptionist`…) link to the
  Omaha pages and vice versa.
- Local links: Chamber and association directories, local business press, supplier partner pages, client
  "built by" credits only with permission.

---

## 11. Biggest risks (and what to do)

| Risk | Why it matters | Response |
|---|---|---|
| Crowded, commoditized category | $49 AI receptionists make "AI" worthless as a pitch | Sell the audit, the done-for-you install and measured results |
| Direct local competitor in roofing | Omaha Voice AI has a head start and a founder story | Lead with plumbing/HVAC; undercut on price; cover the whole journey |
| Sales capacity | This is sold in conversations, not by a website | Bulk audits + calls + visits; plan for many conversations per signed client |
| Local presence | Trust and Google Business Profile need a real Omaha presence | Owner to confirm (question below) |
| GoHighLevel dependency | Price changes, API gaps, support complaints, key rotation 2026-12-21 | `lib/crm` layer; versioned snapshot; test everything in the trial |
| Texting rules | A2P 10DLC registration per client; consent for marketing texts | Missed-call replies answer an inbound call; marketing texts only with consent and STOP handling |
| AI receptionist quality | One bad call can lose a $10,000 job | Transfer to a human, disclose AI, weekly call review for new clients |
| Audit false alarms | Some forms load in ways a simple fetch can't see; some sites block bots | "Couldn't check" label instead of "missing"; hand-verify before outreach |
| Budget | Vercel Pro + a Supabase slot push close to $50 | Pause a dormant Supabase project or accept $45–52 |
| Over-building | A customer portal before customers wastes months | Portal waits for paying clients |
| Claims and reviews law | FTC's review rule; Google bans review gating | No fake proof; review requests go to everyone |
| Roofing seasonality | Winter churn | Pause option or annual prepay discount; balance with plumbing/HVAC |
| Brand | No trademark search yet | Search before buying the domain |

### Questions for the owner

1. **Brand:** go with Holdwater (getholdwater.com), or pick Gasket or Tightline, or keep looking?
2. **Where are you based?** Do you live in or plan to work in person in the Omaha metro? (Affects Google
   Business Profile, in-person sales and how "local" we can honestly sound.)
3. **Supabase slot:** pause one free project (which?), or start a separate Pro org for this business ($25/month)?
4. **Lead industries:** OK to lead with plumbing + HVAC and roofing (instead of roofing alone)?
5. **Prices:** OK to test $297 / $597 / $1,197 with founding-client terms?
6. **Who sells?** Will you do the calls and visits yourself? That changes how much the admin tools need to do.

---

## Sources

GoHighLevel: [pricing](https://www.gohighlevel.com/pricing) · [API index](https://marketplace.gohighlevel.com/docs/llms.txt) · [PIT](https://marketplace.gohighlevel.com/docs/Authorization/PrivateIntegrationsToken/) · [OAuth](https://marketplace.gohighlevel.com/docs/Authorization/OAuth2.0.md) · [rate limits](https://marketplace.gohighlevel.com/docs/other/rate-limits.md) · [webhooks](https://marketplace.gohighlevel.com/docs/webhook/WebhookIntegrationGuide.md) · [AI pricing](https://help.gohighlevel.com/support/solutions/articles/155000006652-ai-product-pricing) · [phone pricing](https://help.gohighlevel.com/en/support/solutions/articles/48001223556) · [A2P fees](https://help.gohighlevel.com/support/solutions/articles/155000005200)

Market: [BLS QCEW 2024 Omaha–Council Bluffs](https://data.bls.gov/cew/data/api/2024/a/area/C3654.csv) · [Nebraska DOL contractor registration](https://dol.nebraska.gov/LaborStandards/Contractors) · [Iowa DIAL](https://dial.iowa.gov/licenses/building/contractors) · [Verisk roof report](https://www.verisk.com/company/newsroom/roofing-reality-check-risk-is-rising-even-in-quiet-storm-years2/) · [WOWT storm costs](https://www.wowt.com/2026/03/06/severe-weather-could-mean-higher-out-of-pocket-costs-omaha-homeowners-needing-roof-repairs/) · [This Old House Omaha roofing](https://www.thisoldhouse.com/near-me/nebraska/omaha/roofing) · [RCFP Nebraska](https://www.rcfp.org/reporters-recording-guide/nebraska/) · [RCFP Iowa](https://www.rcfp.org/reporters-recording-guide/iowa/) · [MOBA](https://moba.com/)

Platforms: [Vercel terms](https://vercel.com/terms) · [Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines) · [Supabase billing](https://supabase.com/docs/guides/platform/billing-on-supabase)

Competitors: linked in section 3.
