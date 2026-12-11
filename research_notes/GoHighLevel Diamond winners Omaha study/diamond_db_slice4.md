# GoHighLevel 2026 Diamond SaaSPRENEUR winners, slice 4 (27 companies): evidence-based company database

Status: complete for all 27 names (25 identified, 2 unknown). Pages seen 2026-12-10 unless noted; written 2026-12-11.

Method: the award page (https://levelup.gohighlevel.com/awards) lists Diamond names as plain text inside `.list--diamond`, with no links (checked with Playwright, 2026-12-10), so every website below was identified by search or by testing likely domains. Each site was rendered with Playwright; the HTML was scanned for GoHighLevel asset hosts (`leadconnectorhq.com`, `msgsndr.com`, `filesafe.space`), and the login subdomain's DNS was resolved (via dns.google). A login host that CNAMEs to `app.msgsndr.com` or `whitelabel.ludicrous.cloud` is GoHighLevel's documented white-label app-domain target, and those login pages load `appcdn.leadconnectorhq.com` / `static.leadconnectorhq.com`; that is treated as **verified** GHL white-label evidence.

Confidence labels: **verified** = seen on the company's own page or in DNS/HTML; **probable** = strong but indirect (third-party page, or name match plus GHL signals); **unknown** = not found.

Reminder for every entry: being a Diamond winner means 1,000+ qualified sub-accounts under the agency. That does NOT prove 1,000 paying customers or any revenue level (sub-accounts can be free, trial, or bundled).

## Key Question 1: Database entries (one per company)

### Takeaway
25 of 27 names were matched to a specific company with verified evidence; 20 of those have a login domain that resolves to GoHighLevel's white-label targets (app.msgsndr.com or whitelabel.ludicrous.cloud), 3 more (Automatic Appointment Funnel, The LO Portal, Van-X Funnels) run GHL-built sites without a branded login domain found, and 2 (RECODemand, StreetTeam) showed no GHL trace on their current public sites. Wealthery and White Cloud LLC could not be identified. Entry numbers are IDs, not alphabetical (RoasFunnels is #17).

### Cited Findings (one entry per company)

### 1. Propernetics
- Website: https://propernetics.com (verified; login link to https://app.propernetics.com).
- Legal entity / country: "Properly Technologies Ltd", registered in England and Wales, company no. 15272301, registered office Ipswich (verified, [terms](https://propernetics.com/terms-8478)). Country: UK.
- Founder: unknown from the site. Trustpilot reviewers mention webinars run by "Tomasz" and "Tom Wade" (probable that these are team members; not confirmed as founders) — [Trustpilot](https://uk.trustpilot.com/review/propernetics.com).
- Industry served: UK property investors / property dealers (verified). Copy: "so you can focus on doing what you do best, doing deals"; "Launch Your Property Website (in 5 minutes)"; live preview events "in London" and at "flip" — [homepage](https://propernetics.com). A reviewer calls it "amazing software for property investors, and sellers" — [Trustpilot](https://uk.trustpilot.com/review/propernetics.com).
- Ideal customer: UK property investors, deal sourcers and small property teams who are "allergic to tech" (verified, homepage wording).
- Type: vertical-specific SaaS product (verified).
- Core product: "Push Button Business Systems": CRM and lead pipeline, document creation and e-signatures, task/follow-up automation, phone and bulk SMS with a local number and call recording, 10+ property website templates, unlimited team members with roles (verified, homepage).
- Problems it solves: juggling "15 different systems", slow follow-up on property leads, building a property website (verified, homepage).
- Pricing: not public (homepage pushes "Book Your Demo"; terms mention a free trial that converts to "the price plan you selected") — [terms](https://propernetics.com/terms-8478), seen 2026-12-10.
- Acquisition: demo booking, live software preview events in London, webinars (verified homepage; webinars per Trustpilot reviews, probable).
- Published customer numbers: none found.
- GHL white-label evidence (verified): app.propernetics.com CNAMEs to `app.msgsndr.com` (GHL white-label target, resolved via dns.google 2026-12-10); homepage HTML loads 180 `leadconnectorhq` and 27 `filesafe.space` asset references (GHL site builder).
- Facebook page: none linked from the homepage.
- How it differs from a generic "AI agency": a niche CRM sold to UK property investors with property website templates and in-person London events; it is software for deal-makers, not a done-for-you AI service.

### 2. PushPress Grow
- Website: https://www.pushpress.com/products/grow (verified). Parent: PushPress (gym management software).
- Country: USA (probable; PushPress is a US company; HQ not re-checked this session).
- Founder: not checked this session (unknown here).
- Industry served: gyms, boutique fitness studios, CrossFit boxes and martial-arts academies (verified, [pricing page FAQ](https://www.pushpress.com/pricing): "Does PushPress work for CrossFit gyms and martial arts academies?").
- Ideal customer: independent gym/studio owners already on PushPress Core (verified: "PushPress Grow is $329/month as a standalone add-on to PushPress Core" — [Grow page](https://www.pushpress.com/products/grow)).
- Type: vertical SaaS add-on (GHL-powered CRM module inside a larger, non-GHL gym-management platform) — hybrid vertical SaaS (verified).
- Core product: gym CRM and marketing automation: lead capture, email/SMS follow-up, trial-to-member sequences, pipeline, websites (verified, [pricing page](https://www.pushpress.com/pricing): "Grow ($329/month): Full CRM with automated workflows, email/SMS, and websites").
- Problems it solves: converting gym leads and trials into members; keeping leads and members in sync with billing/attendance ("Grow is built on the same data layer as PushPress Core... no manual sync") — [Grow page](https://www.pushpress.com/products/grow).
- Pricing (verified, [pricing page](https://www.pushpress.com/pricing), seen 2026-12-10): Core Free $0; Core Pro $159/mo; Core Max $229/mo; Train $79/mo; **Grow $329/mo**; Branded App add-on $97/mo; Full Stack ~$559/mo. Black Friday: 30% off any product for the first 6 months if signed up by 2026-12-11.
- Acquisition: free Core tier as a funnel into paid add-ons (verified), content library/blog (https://www.pushpress.com/blog), G2 reviews (4.8/5 from 196 reviews for the whole platform per search snippet of [G2](https://www.g2.com/products/PushPress/reviews); probable, not re-opened).
- Published numbers: "Gyms running Core plus Grow generate an average 48% more leads per month than Core-only gyms" (company claim, [Grow page](https://www.pushpress.com/products/grow)). No Grow customer count found.
- GHL white-label evidence (verified): grow.pushpress.com CNAMEs to `whitelabel.ludicrous.cloud` (GHL white-label domain target) and its login page loads `leadconnectorhq` scripts (checked 2026-12-10). The main PushPress app (app.pushpress.com) is their own software.
- How it differs: GHL is hidden as a bundled module inside an existing vertical software company's customer base; distribution comes from the gym-management install base, not from ads for "AI".

### 3. RainmakerAI (RainMakerAI, LLC)
- Website: https://rainmakerai.com (verified; "Copyright RainMakerAI, LLC, 7660 Fay Ave #307 La Jolla, Ca 92037").
- Country: USA (La Jolla, California) (verified, homepage footer).
- Founder: unknown (not on site).
- Status: homepage says "We have stopped accepting new customers. The reason why is we already have a LOT of existing customers who pay us every month." (verified, [homepage](https://rainmakerai.com), 2026-12-10).
- Industry served: unknown (the closed homepage shows no product or niche; title is "Turns Leads Into Customers"). Do not confuse with "Rainmaker Reputation AI" (Austin, TX, on G2) or WarPlan AI's "Rainmaker workflows"; no link between them was found.
- Ideal customer / core product / problems: unknown beyond "Turns Leads Into Customers" (lead conversion).
- Type: SaaS product (probable, given white-label app domain); niche unknown.
- Pricing: not public (closed to new customers).
- Acquisition: none visible (closed).
- Published numbers: none (only "a LOT of existing customers").
- GHL white-label evidence (verified): app.rainmakerai.com CNAMEs to `app.msgsndr.com`; homepage built on GHL (132 `leadconnectorhq` references).
- Facebook page: none linked.
- How it differs: cannot be assessed; notable as a GHL white-label that closed its doors to new sign-ups while staying Diamond.

### 4. RECODemand (RECO Demand, "Real Estate Commissions On Demand")
- Website: https://www.recodemand.com (verified).
- Legal entity: "RECO DEMAND CORP." (verified, [about](https://www.recodemand.com/about-us)). Country: USA (probable; "nationwide" US coverage).
- Founder/author: Bradley Pounds is named as author of the 210-page book "Webinar Secrets for Real Estate Agents" (verified, homepage); his role as founder is probable, not stated on the pages read.
- Industry served: residential real estate agents, teams and mortgage professionals (verified: "a performance marketing & sales consulting firm that builds predictable, client-acquisition systems for real estate and mortgage professionals nationwide" — [about](https://www.recodemand.com/about-us)).
- Ideal customer: agents/teams and loan officers who want to stop cold calling or buying leads (verified).
- Type: vertical-specific agency with education/coaching (done-for-you + done-with-you) — vertical agency / hybrid (verified).
- Core product: an educational **webinar client-acquisition funnel** (paid traffic, landing pages, automated email/SMS reminders, webinar presentation, live coaching); four programs: Inner Circle (one-time setup and training intensive), Growth Suite, Executive, Executive Plus (12-month managed campaigns) — [pricing](https://www.recodemand.com/pricing).
- Problems it solves: low-intent leads and long sales cycles; agents become the "local celebrity" by teaching buyers/sellers in a webinar (verified, homepage).
- Pricing: **not public** — "Pricing is quoted per engagement rather than published as a fixed list"; ad spend and software subscriptions are billed separately by third parties — [pricing](https://www.recodemand.com/pricing), seen 2026-12-10.
- Acquisition: "Apply Now" application funnel, a book, a monthly "RECODemand Insider" magazine, virtual events, articles/newsroom, LinkedIn and Facebook (verified, homepage links).
- Published numbers: "1,000+ Webinars launched", "200,000+ Leads generated", with the company's own note that figures are aggregate, not per client (verified, homepage).
- GHL white-label evidence: **none found publicly**. The marketing site has no GHL asset references and app.recodemand.com does not resolve (2026-12-10). The site says CRM subscriptions are billed by those providers, which fits clients being placed in GHL sub-accounts (inference only).
- Facebook page: https://www.facebook.com/recodemand (verified link on homepage).
- How it differs: sells one specific, teachable acquisition method (local homebuyer/seller webinars) to one profession, not a general "AI agency" stack; strong disclaimers and published methodology.

### 5. REI Reply
- Website: https://reireply.com (verified).
- Legal entity: "REI Reply Inc." (verified, [terms](https://reireply.com/terms-of-service)). Country: USA (verified, terms reference United States law).
- Founder: unknown (not found on pages read).
- Industry served: real estate investors and wholesalers (verified: "the Only AI Powered Contact Center Built for Investors"; "the #1 automation platform for wholesalers, real estate investors" — [homepage](https://reireply.com)).
- Ideal customer: wholesalers and small investor teams doing motivated-seller marketing (verified).
- Type: vertical SaaS product with community/training (verified).
- Core product: CRM plus AI contact center ("REBA" AI voice agents), REI AI Leads (motivated-seller data), SkipTrace Butler integration ($0.01 skip tracing), AI Ads Manager, built-in contracts ("DocuSign Killa"), investor campaign templates, mobile app on iOS/Android (verified, homepage).
- Problems it solves: replacing separate CRM, dialer, text blaster, seller leads, automations and VAs (verified: "replaces your CRM, dialer, text blaster, seller leads, automations, and VAs...all in one $99 system").
- Pricing (verified, [homepage](https://reireply.com), seen 2026-12-10): **$99/month**; usage billed at $0.01 per SMS segment, $0.01/min inbound voice, $0.016/min outbound voice, $0.135 per thousand AI words; "FREE Done For You A2P Registration" (valued at $397). A third-party review also lists a $99/month standard plan ([Real Estate Skills](https://www.realestateskills.com/blog/rei-reply)).
- Acquisition: low-price "$99" offer, comparison/"what you'd pay separately" value stack, community of investors, content on its blog (e.g. [best REI texting platform 2026](https://reireply.com/post/best-rei-texting-platform-2026)).
- Published numbers: "35,000+ Real Estate Investors Trust REI Reply"; users "collectively making 600+ deal every month" (company claims, homepage). Third-party note: product launched in 2020 ([PropertyLeads](https://www.propertyleads.com/rei-reply-reviews/)).
- GHL white-label evidence (verified): app.reireply.com CNAMEs to `whitelabel.ludicrous.cloud`; homepage has 1,343 `leadconnectorhq` references.
- Facebook page: none linked from homepage.
- How it differs: deep vertical bundling (data, skip tracing, contracts, A2P setup) at a very low price point for one buyer type; competes with REsimpli/REI BlackBook rather than with AI agencies.

### 6. SalesFlow BV
- Website: https://salesflow.nl (verified; footer "SalesFlow BV ... KVK: 83835423"). Not to be confused with salesflow.be or Salesflare BV.
- Country: Netherlands (verified, Dutch KVK number, Dutch-language site, euro pricing).
- Founder: unknown (not on pages read).
- Industry served: horizontal — Dutch SMBs and B2B sellers; site claims its built-in "SalesMachine blauwdruk" is "Verantwoordelijk voor €45.000.000 in 75 branches" (verified, [homepage](https://salesflow.nl)). Testimonials include a business network owner and an education provider (leskwaliteit.nl).
- Ideal customer: Dutch small businesses and consultants who sell B2B, especially via LinkedIn (verified: separate "SalesFlow LinkedIn" automation product).
- Type: horizontal SaaS product (with a sales-method blueprint bundled) (verified).
- Core product: all-in-one website/funnel builder, CRM, workflow automation, booking, Google reviews, AI chatbot, social scheduling, e-signatures, plus a LinkedIn outbound automation tool and the "SalesMachine" playbook of ready templates (verified, homepage and [pricing](https://salesflow.nl/pricing)).
- Problems it solves: disorganised marketing/sales and tool sprawl (testimonial: dropped Typeform, MailBlue, Calendly and Buffer, saving at least €240/month) (verified, homepage).
- Pricing (verified, [pricing](https://salesflow.nl/pricing), seen 2026-12-10): SalesFlow LinkedIn €69/mo (extra LinkedIn senders €60 each); SalesFlow marketing & sales €89/mo*; SalesFlow Alles-in-1 €150/mo*. *Plus usage: email €0.001 per send, SMS €0.0134 each, AI €0.135 per 1,000 words. Unlimited contacts and users. 14-day free trial; monthly or yearly terms. No setup fee shown.
- Acquisition: 14-day free trial, "Gratis training" page, affiliate program (https://salesflow.nl/affiliates), "Voor agencies" page, "Overstapservice" (migration service) (verified, site links).
- Published numbers: "Gewaardeerd door 600+ bedrijven" (rated by/used by 600+ businesses) (verified, homepage).
- GHL white-label evidence (verified): app.salesflow.nl CNAMEs to `whitelabel.ludicrous.cloud`; site built on GHL (431 `leadconnectorhq` references).
- Facebook page: none linked from homepage.
- How it differs: a local-language, local-currency rebrand of GHL with a LinkedIn outbound add-on and a named sales "blueprint"; it is a software subscription with a method, not an AI service.

### 7. SalesProcess (SalesProcess™ by Peng Joon)
- Website: https://www.salesprocess.com (verified; "SalesProcess™ by Peng Joon" on [plan page](https://salesprocess.com/plan)). Not salesprocess.io (an unrelated site).
- Founder: Peng Joon (verified, plan page footer). Country: unknown (not stated on the pages read).
- Industry served: horizontal — online coaches, course creators and info-product sellers (probable: features stress funnels, upsells/order bumps, high-ticket closes, members areas and courses; bonus is a ticket to the "Internet Mastery Retreat") — [homepage](https://www.salesprocess.com), [plan](https://salesprocess.com/plan).
- Ideal customer: entrepreneurs selling online offers who follow Peng Joon's training.
- Type: hybrid (education business + SaaS) (probable).
- Core product: GHL-based funnels, CRM, calendars, email/SMS, memberships/courses, plus templates and "5 X LIVE Daily Office Hours" (verified, plan page).
- Problems it solves: needing "a dozen different softwares" to market, sell and deliver online (verified, homepage).
- Pricing (verified, [plan](https://salesprocess.com/plan), seen 2026-12-10): 14-day free trial then **$97/month** ("Normally $297 / Month"); annual **$997/year** ("Normally $3,564 / Year") with invite-only affiliate program at "50% Recurring Commissions for LIFE" and a 5-day in-person retreat ticket. Add-ons: Twilio texts ~$0.08 each; "Sales Process Mail is $20/m for up to 5,000 sends or $35/m for 50,000 sends" (homepage). Homepage also says the founding offer "will be retired once we hit 1,000 members" (dated scarcity copy).
- Acquisition: founder audience (training/events), free trial, affiliate program (https://www.salesprocess.com/affiliate), live office hours, retreat bundle (verified).
- Published numbers: none (only the "1,000 members" cap copy, which is not a member count).
- GHL white-label evidence (verified): app.salesprocess.com CNAMEs to `app.msgsndr.com`; site built on GHL.
- Facebook page: none linked from homepage.
- How it differs: an influencer/educator's audience monetised with a branded GHL plus daily coaching and events; the moat is the trainer's following.

### 8. ScaleTutor
- Website: https://www.scaletutor.com (verified; login https://app.scaletutor.com). Not scaletutor.io (parked).
- Founder: Elliot Phillips, "Northampton, United Kingdom" (verified, sales letter on homepage). Country: UK.
- Industry served: private tutors, teachers and tutoring businesses, especially online tutors (verified: "ATTENTION TEACHERS & TUTORS"; "Grow Your Tuition Business And Help You Get More Online Students").
- Ideal customer: solo online tutors and small tuition businesses with "no tech skills" (verified).
- Type: vertical SaaS + education (challenge/course) — hybrid (verified).
- Core product: GHL platform with tutor-specific funnel templates, pipeline, Stripe payments at booking, pre-written email sequences, course delivery, reviews/reporting; framed as Attract, Capture, Convert, Deliver, Track (verified, homepage).
- Problems it solves: getting more students, chasing payments, tech overwhelm (verified).
- Pricing: not shown on the homepage (14-day free trial; price only at checkout) — "not public" on pages read, seen 2026-12-10.
- Acquisition: 14-day free trial paired with a free "14 Day Funnel Fast Track Challenge For Online Tutors"; long-form founder sales letter with video (verified, homepage).
- Published numbers (company claims, homepage): "20,000+ STUDENTS ENROLLED", "$9.8M+ TUTORING INCOME", "250,000+ LEADS GENERATED", "3,000+ TUTORS HELPED". These are not paying-customer counts.
- GHL white-label evidence (verified): app.scaletutor.com CNAMEs to `whitelabel.ludicrous.cloud`; homepage has 579 `leadconnectorhq` references.
- Facebook page: none linked from homepage.
- How it differs: a narrow profession (tutors) plus a challenge-based onboarding that teaches the marketing method; not sold as AI.

### 9. Springboard (Springboard CRM, with Perry Belcher)
- Website: https://springboardcrm.com (verified; login https://app.springboardcrm.com). Ambiguous name: this is the GHL white-label matched by DNS; springboard.com (the online-education company) is a different entity.
- Founder/face: Perry Belcher (verified: "Get The Full Power Of Springboard CRM With Perry Belcher" — [pricing special](https://springboardcrm.com/pricingspecial90day)). Country: USA (probable; billed in USD).
- Industry served: horizontal — small-business owners and marketers (verified: "designed specifically for business owners and marketing professionals").
- Ideal customer: members of Perry Belcher's Ignite Mastermind / Driven Mastermind and similar small-business marketers (verified, special-pricing page).
- Type: hybrid (mastermind/education audience + SaaS) (verified).
- Core product: CRM, email/SMS, workflows, booking, funnels/websites, unified inbox, reviews, analytics, AI ad creation and "One-Click Campaigns ... using UpHex technology", task/time tracking (verified, [homepage](https://springboardcrm.com)).
- Problems it solves: paying for "17+ expensive tools" (claims "$3,231 Avg. Monthly Savings") (verified, homepage claim).
- Pricing (verified, [pricing special](https://springboardcrm.com/pricingspecial90day), seen 2026-12-10): for mastermind members, **90-day free trial then $297/month**, 30-day money-back guarantee; email, text, AI and premium features billed per use. Homepage markets it as "Free" for 90 days.
- Acquisition: mastermind membership (Ignite Mastermind, https://ignitemastermind.org), long free trial, private coaching community with weekly tech training (verified).
- Published numbers: none (only savings claims).
- GHL white-label evidence (verified): app.springboardcrm.com CNAMEs to `app.msgsndr.com`; homepage source mentions `gohighlevel` 10 times.
- Facebook page: none linked.
- How it differs: software bundled into a high-ticket mastermind run by a well-known direct-response marketer.

### 10. Squadd (Squadd SRL)
- Website: https://squaddcrm.com (verified; also squadd.it). squadd.com is a parked domain for sale (not the company).
- Legal entity / country: "Squadd SRL – P.iva IT06256330876 – Via San Domenico Savio 13, Caltagirone (CT)" (verified, homepage footer). Country: Italy.
- Founder: unknown (not on pages read).
- Industry served: horizontal — Italian SMEs ("Gestionale PMI all-in-one"); one Trustpilot reviewer uses it to run gym memberships (probable, [Trustpilot](https://ca.trustpilot.com/review/squaddcrm.com)).
- Ideal customer: Italian small-business owners who want WhatsApp automation and Italian-language support (verified).
- Type: horizontal SaaS with a service layer ("consulente dedicato") — hybrid (verified).
- Core product: GHL-based CRM, WhatsApp, automations, calendars, blog, AI Studio, plus a dedicated consultant who helps implement month by month (verified: "al prezzo di un Software, noi ti diamo una suite completa con un consulente dedicato").
- Problems it solves: lost leads, unsent quotes, missed follow-ups (verified, homepage).
- Pricing (verified, [prezzi](https://squaddcrm.com/prezzi-e-prova-gratuita), seen 2026-12-10): PRO €97/month or €970/year; MAX €197/month or €1,970/year; a third tier shown without a price on the rendered text; "Setup incluso" on each; 14-day free trial.
- Acquisition: 14-day free trial, free business "check-up", YouTube tutorials openly titled with "GoHighLevel" (e.g. "Come Generare PREVENTIVI AUTOMATICI con GoHighLevel/Squadd"), a "GoHighLevel in italiano" page and a "GHL" nav link (verified, homepage).
- Published numbers: "SCELTO OGNI GIORNO DA OLTRE 900 AZIENDE" (chosen by 900+ businesses) (verified, homepage); Trustpilot ~146 reviews, 4.5 (per search snippet, probable).
- GHL white-label evidence (verified): app.squaddcrm.com CNAMEs to `whitelabel.ludicrous.cloud`; the site openly markets itself as GoHighLevel in Italian.
- Facebook page: https://www.facebook.com/squaddcrm (verified link).
- How it differs: language/market localisation plus a human consultant at software price; openly rides GoHighLevel search demand in Italian.

### 11. StreetTeam CRM (StreetTeam by Modern Musician)
- Website: https://streetteam.fm (probable match; streetteamcrm.com does not resolve and streetteam.io / streetteamapp.com are parked). The App Store app "StreetTeam" describes "a full-fledged CRM, a social media scheduler... a website and funnel builder, email/SMS auto-responders" "Developed by musicians, for musicians" (per search snippet of [App Store listing](https://apps.apple.com/ae/app/streetteam/id6443507982)); a free-trial page sits at modernmusician.streetteam.fm.
- Company / founder: Modern Musician; "FOUNDER AND CEO Michael Walker" (of the band Paradise Fears); "We started in 2019"; "We build the tools artists use... That software is StreetTeam." (verified, [about](https://modernmusician.fm/about)). Country: USA (probable).
- Industry served: independent musicians/artists (verified).
- Ideal customer: independent artists who want to sell memberships, merch, tickets and direct music sales to their fans (verified, [homepage](https://streetteam.fm)).
- Type: hybrid — coaching/education business (Modern Musician programs) + vertical SaaS (verified).
- Core product: fan CRM, fan journeys/automations, branded "Inner Circle" membership tiers, digital "Relics", direct song sales with "StreetTeam Coins" (verified, homepage).
- Problems it solves: artists depending on streaming payouts and labels; building recurring fan revenue (verified).
- Pricing (verified, [pricing](https://streetteam.fm/pricing), seen 2026-12-10): software shown at **$97/mo** (and a $33/mo figure on the page, apparently an annual-equivalent; not confirmed); coaching program "$5,000 · payment plans available" for 12 months; free 5-Day Challenge entry point.
- Acquisition: free 5-day challenge, Modern Musician podcast, YouTube/coaching testimonials, high-ticket program (verified).
- Published numbers: "$1.9M+" shown on homepage (context: artist earnings "since StreetTeam opened to artists"; exact meaning unclear); "coached thousands of artists" ([about](https://modernmusician.fm/about)).
- GHL white-label evidence: **not found on the current site** (no GHL assets on streetteam.fm; app.streetteam.fm is on Vercel DNS). The App Store feature list matches the standard GHL white-label app description, so a GHL-based CRM (now or earlier) is **probable**, not verified. The site may have moved its front end off GHL.
- Facebook page: none linked.
- How it differs: musician-specific creator economy (fan memberships, coins) sold through a coaching company; not a local-business offer.

### 12. Synamate™ (Synamate Technologies Private Limited)
- Website: https://synamate.com (verified).
- Founder: "Founder & CEO Joshua Daniel Pasumarthi"; founded 2022; HQ Tarnaka, Secunderabad, Hyderabad, India; CIN U72500TG2022PTC162378 (verified, [about](https://synamate.com/about)). Country: India.
- Industry served: horizontal — Indian entrepreneurs, coaches, course sellers and growing businesses (verified: "The go-to business operating system for entrepreneurs and business owners"; replaces Teachable/Kajabi/Wati/ManyChat).
- Ideal customer: Indian SMBs and info-product sellers who sell over WhatsApp and Meta ads (verified: WhatsApp inbox and ad-tracking emphasis).
- Type: horizontal SaaS product (verified).
- Core product: funnels/websites, CRM, WhatsApp/email/SMS/social inbox with AI bots, courses/memberships with PWA app, ad tracking "Replaces 60% of HYROS", calendars, reporting (verified, [homepage](https://synamate.com)).
- Problems it solves: software sprawl and cost ("Slash software costs by at least 90%") (verified).
- Pricing (verified, [pricing](https://synamate.com/pricing), seen 2026-12-10): one plan, all features; yearly **₹59,999/year** ("Works out to ₹5,000 a month"); monthly and 6-month options exist on the toggle but their amounts were not in the rendered text; 14-day free trial. Support by email and WhatsApp, 10am–5pm IST Mon–Sat.
- Acquisition: 14-day free trial plus free 1-on-1 discovery call; affiliate program (FirstPromoter, https://synamate.firstpromoter.com) and "Partner with us" (verified).
- Published numbers: none found.
- GHL white-label evidence (verified): app.synamate.com CNAMEs to `whitelabel.ludicrous.cloud`.
- Facebook page: none linked from homepage.
- How it differs: country localisation (INR pricing, WhatsApp-first, IST support), sold as a cost-cutting tool to Indian entrepreneurs.

### 13. Tekmatix Pty Ltd
- Website: https://tekmatix.com (verified).
- Founder: Sarah Cordiner ("I founded Tekmatix because...") (verified, [homepage](https://tekmatix.com)). Country: Australia ("TRUSTED BY 1,000+ BUSINESSES IN AUSTRALIA AND 30+ COUNTRIES"; AUD pricing) (verified).
- Industry served: horizontal — course creators, coaches, service and trade businesses, local bricks-and-mortar businesses (verified: homepage sections "Service & Trade Businesses", "Local 'Bricks-and-Mortar' Businesses": "Get found on Google, collect reviews automatically, take Tap to Pay on your phone").
- Ideal customer: non-technical Australian small-business owners ("Most of our customers aren't tech people") (verified).
- Type: horizontal SaaS with services (hybrid: in-house "Teksperts" by the hour, set-up services, partner network) (verified).
- Core product: websites, funnels, CRM, email, courses, communities, events with QR ticketing, project management, AI booking bot/agents, MCP connection so Claude/ChatGPT can act on the CRM, "Business Brain" onboarding (verified, homepage and [pricing](https://tekmatix.com/pricing)).
- Problems it solves: paying more per contact/seat as you grow; tech overwhelm (verified, founder quote).
- Pricing (verified, [pricing](https://tekmatix.com/pricing), seen 2026-12-10): Launch A$75/mo (US$50, up to 1,000 contacts); Starter A$150/mo (US$97); Pro A$230/mo (US$149); Max A$497/mo (US$349, up to 5 sub-accounts, US$50 AI credits/mo, monthly 60-min Tekspert session). Usage (email, SMS, calls, AI) pay-as-you-go; 7-day free trial (none on Max); annual = 1 month free; no lock-in.
- Acquisition: free trial, Facebook group (https://www.facebook.com/groups/1130077244603618), YouTube (@tekmatix), affiliate program (https://affiliates.tekmatix.com), verified-partner referral network that pays referral fees to Tekmatix, paid tech services (verified, [partners](https://tekmatix.com/partners)).
- Published numbers: "Loved by 1,000+ businesses globally" (verified, homepage claim).
- GHL white-label evidence (verified): app.tekmatix.com CNAMEs to `whitelabel.ludicrous.cloud`; homepage mentions HighLevel 18 times (comparison content).
- Facebook page: https://www.facebook.com/tekmatix (verified link).
- How it differs: founder-led brand (an education-industry personality), unlimited contacts/users pricing, human "Tekspert" service layer and a partner marketplace; positions AI as plugging your own Claude/ChatGPT into the CRM.

### 14. The Automatic Appointment Funnel™ (Kai Bax / ScaleClients)
- Website: https://automaticappointmentfunnel.com (verified: page title "Automatic Appointment Funnel™"; offer at /offer, checkout at /order-form). Skool community: https://www.skool.com/automatic-appointment-funnel-2780 (per search). Note: aafunnel.com is a different, unrelated product (Indian-law terms, no GHL).
- Founder: Kai Bax (refund contact "kai@scaleclients.io" on the [order form](https://automaticappointmentfunnel.com/order-form)); linked business ScaleClients.io ([Trustpilot](https://www.trustpilot.com/review/scaleclients.io?page=5)). Country: unknown from pages read.
- Industry served: digital marketing agencies, coaches/consultants and online service businesses (verified: "For Digital Agencies, Coaches/Consultants, And Online Service-Based Businesses Who Need More Clients!" — [offer](https://automaticappointmentfunnel.com/offer)).
- Ideal customer: agency owners who want to sell $3k–$4k/month retainers using paid inbound ads.
- Type: education business + software (course/templates delivered inside a GHL account) — hybrid (verified).
- Core product: a one-click-installed paid-ads appointment funnel: ad scripts, offer template, funnel, "Appointment Confirmation" and "Fast Five" email automations imported "straight into the Automatic Appointment Funnel" account, media-buying framework, niche list, sales-call scripts, fulfilment model (verified, offer page).
- Problems it solves: agencies relying on manual outreach; low show-up rates; small retainers (verified).
- Pricing (verified, [order form](https://automaticappointmentfunnel.com/order-form), seen 2026-12-10): **$97/month**, cancel anytime, 30-day money-back guarantee ("Save $200/month" framing). A third-party review mentions a $27/month price at some point (older, unverified — [IPPEI](https://ippei.com/automatic-appointment-funnel/)).
- Acquisition: paid ads to a long-form sales letter, free Skool community, testimonials, upsell into 1-on-1 programs ("1on1 clients (who pay me $48k/year)") (verified, offer page).
- Published numbers (seller claims, offer page, not verified): "OVER 4,000 Clients Who On Average Pay A $3.9k/Month Retainer"; "Scaled 68 Businesses Past $100k/mo And 16 Past $1M/mo" (the page also says 63 elsewhere, an internal inconsistency); founder agency "$47k/month To $760k/month In 24 Months". Treat as marketing claims.
- GHL white-label evidence: funnel pages built on GHL (158–228 `leadconnectorhq`/`msgsndr` references) (verified); selling a $97/month "install with one click" account fits GHL SaaS-mode sub-accounts with a snapshot (probable). No branded app login domain found (app.automaticappointmentfunnel.com does not resolve).
- Facebook page: none linked.
- How it differs: it sells the agency-growth method itself (to other agencies) as a monthly subscription; the customer is the AI/marketing agency, not the local business.

### 15. The LO Portal (moving to "Viato")
- Website: https://theloportal.com (verified; title "The LO Portal | Mortgage CRM").
- Founder / country: unknown (not on page); USA probable (mortgage "LO" = loan officer).
- Status: "The LO Portal is transitioning to Viato our new custom-built software platform... built from the ground up with zero reliance on third-party systems... And yes — it's still FREE" (verified, [homepage](https://theloportal.com), 2026-12-10).
- Industry served: mortgage loan officers (verified, "Mortgage CRM").
- Ideal customer: individual loan officers (probable).
- Type: vertical SaaS (free to users) (verified "FREE"); how it is monetised is unknown (possibly sponsored by a lender or lead provider; not confirmed).
- Core product: mortgage CRM (details not shown on the transition page).
- Pricing: **free** (verified, homepage).
- Acquisition: unknown.
- Published numbers: none.
- GHL white-label evidence (verified for the old site): homepage built on GHL (171 `leadconnectorhq` references); app.theloportal.com did not resolve to a GHL target on 2026-12-10. The "zero reliance on third-party systems" line indicates it is migrating away from GHL to its own software.
- Facebook page: none linked.
- How it differs: free vertical CRM for loan officers; now leaving GHL, which is itself a signal (Diamond-level scale can push operators to build their own stack).

### 16. UNIK360 APP (Unik Media Group)
- Website: https://unik360.com (verified; login http://app.unik360.com).
- Company / country: "© Copyright 2026 Unik Media Group"; 66 West Flagler St, Suite 928, Miami, FL 33130 (verified, [about](https://unik360.com/about)). Country: USA. Founder: unknown.
- Industry served: pay-per-call affiliate marketers / performance marketers (verified: "Everything You Need To Run Profitable Pay-Per-Call Campaigns"; templates for "multiple high-converting offers"; YouTube channel "@paypercallsecrets").
- Ideal customer: affiliate media buyers running pay-per-call offers (insurance, home services etc. "in all the major verticals" — vertical list not specified).
- Type: vertical SaaS + training/community (hybrid) (verified).
- Core product: unlimited landing pages, done-for-you pay-per-call landers and a weekly-updated ad "Creative Library", SMS/email, basic call tracking ("UNIK360 is not an alternative to Ringba"), unified inbox, automations, Facebook CAPI, chatbots, private Facebook group (verified, [homepage](https://unik360.com)).
- Problems it solves: building and testing pay-per-call landers and creatives quickly (verified).
- Pricing (verified, homepage pricing section, seen 2026-12-10): **Essentials $97/month** ("Single Pricing. Unlimited Everything"); includes monthly credits for about 1,008 texts or 937 call minutes or 11,846 emails, then $0.021/min calls and $0.0119/SMS segment; numbers $0.50–$2.50; "no 1-1 slack or facebook group support with the $97/mo plan".
- Acquisition: YouTube (Pay Per Call Secrets), blog, private Facebook group, affiliate-marketing training (verified).
- Published numbers: none found.
- GHL white-label evidence (verified): app.unik360.com CNAMEs to `app.msgsndr.com`; site built on GHL.
- Facebook page: https://facebook.com/unik360ppc (verified link).
- How it differs: serves affiliate lead sellers (the people who generate calls for local businesses), not the local businesses themselves.

### 17. RoasFunnels (Roas Funnels)
- Website: https://roasfunnels.com/home (verified; roasfunnels.com root returns 404, the site lives at /home; login https://app.roasfunnels.com; affiliates https://afiliados.roasfunnels.com).
- Country: Spain (probable: euro pricing, Spanish copy; a third-party review says it was created by two brothers from Santander, Spain, with Meta Ads experience — [formacionconresultados.com](https://formacionconresultados.com/roas-funnels-opiniones/), unverified). Founders: names not found.
- Industry served: horizontal — Spanish-speaking business owners, agencies and creators (verified: "PARA DUEÑOS DE NEGOCIO, AGENCIAS O CREADORES").
- Ideal customer: Spanish-language marketers and small agencies; YouTube content targets would-be "funnel experts" getting first clients (probable, [YouTube](https://www.youtube.com/watch?v=OWx2Bc6p3UM)).
- Type: horizontal SaaS + training (hybrid) (verified: "landing pages, CRM, automatizaciones, correos, WhatsApp, embudos y formación").
- Core product: Spanish-language GHL: funnels/landing pages, email marketing, booking, forms/quizzes, WhatsApp marketing, CRM, reviews, step-by-step training (verified, homepage).
- Problems it solves: turning ad traffic into customers automatically; Spanish-language support "con nombre y apellidos" (verified).
- Pricing (verified, [homepage](https://roasfunnels.com/home), seen 2026-12-10): **€87/month** or **€870/year** (saves €174); 14-day free trial; email sending $0.675 per 1,000.
- Acquisition: free trial, YouTube channel ("Roas Funnels - Software de Marketing Digital"), Instagram (@roasfunnels), affiliate program "up to 25% commission" per referred client (per search snippet), WhatsApp support (verified/probable as noted).
- Published numbers: none found.
- GHL white-label evidence (verified): app.roasfunnels.com CNAMEs to `app.msgsndr.com`; site built on GHL (232 `leadconnectorhq` refs); Wappalyzer even lists "Roas Funnels" as a marketing-automation technology ([Wappalyzer](https://www.wappalyzer.com/technologies/marketing-automation/roas-funnels/)).
- Facebook page: none linked on the page read.
- How it differs: Spanish-language market localisation, run by media buyers; sells to agencies/freelancers as much as to end businesses.

### 18. Van-X Funnels (Van X Funnels by Van Studios)
- Website: https://vanstudios.co.za/van-x-funnels-software (verified; title "VAN X Funnels Software"; other pages: /van-x-lite-info-page, /affiliate-sign-up, /van-x-funnels-30-day-trial).
- Company / country: Van Studios, South Africa (verified: .co.za domain, rand pricing; Facebook "vanstudios.sa"). Founder: unknown.
- Industry served: horizontal — South African small-business owners, coaches and lead-gen/high-ticket sellers (verified: "Small business owners wanting structure and automation"; "Entrepreneurs running high-ticket offers or lead generation campaigns").
- Ideal customer: first-time funnel builders ("Lite is made for first-time funnel builders") and resellers/affiliates (verified).
- Type: horizontal SaaS + community + affiliate model (hybrid) (verified).
- Core product: funnels/website builder (100+ templates), payments, forms, automations, unified inbox, reputation, analytics; higher tiers add "Van X Funnel Junkies Club" access and AI-driven outbound calls with scripts and transcripts (verified, software page).
- Problems it solves: duct-taping several tools; missed leads (verified, testimonials).
- Pricing (verified, [software page](https://vanstudios.co.za/van-x-funnels-software), seen 2026-12-10): four tiers listed at **R297, R950, R2,750 and R4,997 per month** (tier-to-price mapping not fully legible in rendered text; Lite and Pro are named). Search snippets also cite Lite at $49/month and a third-party post cites R950/month for "Funnel Junkies" (not verified on official pages). A 30-day trial page exists.
- Acquisition: affiliate/referral program pitched as passive income, "Funnel Junkies" community, WhatsApp support, 30-day trial, YouTube (@VanStudios_HQ), LinkedIn (verified links).
- Published numbers: none found.
- GHL white-label evidence: site built on GHL (340 `leadconnectorhq`, 47 `msgsndr` references) (verified); no branded app login domain found (app.vanstudios.co.za not a GHL CNAME). White-label status is **probable** (Diamond winner + GHL site), login domain unknown.
- Facebook page: https://www.facebook.com/vanstudios.sa (verified link).
- How it differs: emerging-market localisation (rand pricing) with an affiliate "earn by referring" engine; an AI outbound-calling tier on top.

### 19. Vidlead Studio
- Website: https://www.vidlead.com (verified; title "Vidlead Studio: CRM for Video Professionals"; login via studio.vidlead.com).
- Country: USA (probable: Trustpilot profile lists a Washington, US address — [Trustpilot](https://ch.trustpilot.com/review/vidlead.com)). Founder: unknown.
- Industry served: videographers, wedding filmmakers and video production companies (verified).
- Ideal customer: freelance videographers and small production companies; Vidlead also runs a marketplace ("Hire Video Pros", "Find Work") (verified, homepage nav).
- Type: vertical SaaS + marketplace (hybrid) (verified).
- Core product: website/funnel builder, CRM, invoices/contracts/estimates, booking, email/SMS, automations, project pipeline, video hosting and client review ("Replaces Frame.io, Vimeo, Dropbox") (verified, [homepage](https://www.vidlead.com)).
- Problems it solves: subscription sprawl for video businesses (claims "$270+/mo" saved) and winning video clients (verified).
- Pricing (verified, homepage, seen 2026-12-10): **$97/month or $970/year** (save $200); 14-day free trial; no contracts; includes 1-on-1 onboarding (DNS, domain email, account setup) and a "14-day bootcamp".
- Acquisition: free trial with done-for-you onboarding, bootcamp, a lead marketplace for video pros (attracts the audience), YouTube (@vidlead), Facebook (verified links).
- Published numbers: "Rated 4.9 out of 5 on Trustpilot" (verified homepage claim). No customer count found.
- GHL white-label evidence (verified): studio.vidlead.com CNAMEs to `whitelabel.ludicrous.cloud`; homepage loads `filesafe.space`/`msgsndr` assets.
- Facebook page: https://www.facebook.com/VIDLEADOFFICIAL/ (verified link).
- How it differs: owns a marketplace where clients look for videographers, then sells the CRM to the creatives; strong niche fit (video review module).

### 20. Wealthery
- Website: **unknown**. Tried: wealthery.com (returns an essentially empty page, 23 characters of text, on AWS), wealthery.io / .ai / .app (no response), wealthery.co (redirects to an unrelated "Get Gold & Silver - Keith Troup" page on getmoneysmart.app), web searches for "Wealthery" with CRM/HighLevel/coaching/agents.
- Only same-name entity found: a Google Play app "Wealthery" (package com.honeycommb.wealthery) described as a social media app for like-minded high achievers with weekly coaching (per search snippet of [Google Play](https://play.google.com/store/apps/details?id=com.honeycommb.wealthery)). It is built on Honeycommb (a community-app builder), not GoHighLevel, so it is **not confirmed** as the Diamond winner.
- All fields (industry, customer, type, product, pricing, acquisition, numbers, GHL evidence, founder, country): unknown.
- Inference only: the name suggests a wealth/finance-education audience; do not classify on that basis.

### 21. Wealthy CRM (Wealthy Investor, Ryan Pineda)
- Website: https://wealthycrm.com redirects to https://wealthyinvestor.com (verified); CRM login https://app.wealthycrm.com.
- Founder: Ryan Pineda (verified: bio on [wealthyinvestor.com](https://wealthyinvestor.com): "in the real estate industry since 2010", "invested in over $100,000,000 of real estate", "over 1 billion views on social media"; lives in Las Vegas, NV). Country: USA.
- Industry served: real estate investors and wholesalers (verified: "Motivated Seller Leads, Software, Coaching, and Capital - All in One Platform").
- Ideal customer: beginner and intermediate real estate investors who follow Ryan Pineda's content (the lead form asks how many deals you have closed and how much capital you have) (verified).
- Type: education business + vertical SaaS + leads (hybrid) (verified).
- Core product: Wealthy CRM ("a complete command center to manage leads, track deals, automate follow-ups") plus "Wealthy Deals" AI deal finder, motivated-seller leads, coaching (live calls, 1-on-1, in-person workshops) and capital (verified).
- Problems it solves: finding motivated sellers and running follow-up without cold calling (verified).
- Pricing: **not public** (application/lead form, phone sales) — seen 2026-12-10.
- Acquisition: founder's social media audience ("over 1 billion views"), application form with qualifying questions, phone/text sales team, coaching upsell (verified).
- Published numbers: "Since 2018, Wealthy Investor has trained thousands of students" (verified, homepage).
- GHL white-label evidence (verified): app.wealthycrm.com CNAMEs to `whitelabel.ludicrous.cloud`; wealthyinvestor.com built on GHL (633 `leadconnectorhq` refs).
- Facebook page: none linked.
- How it differs: CRM is a retention tool inside a creator-led coaching business; acquisition is the influencer's content, not ads for software.

### 22. WeSales CRM
- Website: https://www.wesalescrm.com (verified; login https://app.wesalescrm.com).
- Country: Brazil (verified: Portuguese site, R$ pricing, "Donos de negócio brasileiros"). Legal entity/founder: not found on page ("© 2026 WeSales CRM").
- Industry served: horizontal — Brazilian SMBs that sell over WhatsApp; testimonials include an agency owner and a clinic owner (verified, homepage).
- Ideal customer: "Para quem vende no WhatsApp e precisa parar de perder lead hoje" (verified, Essencial plan text).
- Type: horizontal SaaS (with onboarding meeting and course) (verified).
- Core product: CRM with unlimited users/contacts, WhatsApp via QR code (no per-message cost), Instagram DM/comment automation, AI message and call agents, multichannel inbox (WhatsApp, Instagram, Messenger, TikTok), email/SMS, pipelines, social scheduling, mobile app, 50+ lesson course; claims "Parceiro Oficial Meta" (verified, homepage).
- Problems it solves: lost WhatsApp leads; paying per seat (comparison table: separate tools "Mais de R$ 2.700/mês" vs "A partir de R$ 147/mês") (verified).
- Pricing (verified, [homepage #planos](https://www.wesalescrm.com/#planos), seen 2026-12-10): Essencial **R$147/mo** (listed "De R$197", 25% off); Avançado **R$197/mo** ("De R$297", 35% off); Profissional **R$297/mo** ("De R$497"); annual option with "2 Meses Grátis"; 7-day guarantee; no lock-in.
- Acquisition: discount-led self-serve checkout with UTM-tagged signup links (indicates paid traffic), welcome onboarding call, video testimonials, course (verified/probable).
- Published numbers: none found.
- GHL white-label evidence (verified): app.wesalescrm.com CNAMEs to `whitelabel.ludicrous.cloud`.
- Facebook page: none linked from the rendered homepage.
- How it differs: WhatsApp-first Brazilian localisation with unlimited seats, priced in reais well below US GHL resellers.

### 23. White Cloud LLC
- Website: **unknown**. Tried: whitecloudllc.com ("Coming Soon" page), whitecloud.ai and whitecloud.io (parked/registrar pages), thewhitecloud.com (for sale), whitecloudcrm.com (no response), and web searches combining "White Cloud LLC" with HighLevel/CRM/software.
- All fields: unknown. No GHL evidence found. Possibly an agency trading under a different brand name; cannot be identified reliably.

### 24. XLeads
- Website: https://xleads.com (verified; login https://login.xleads.com).
- Company: "© 2026 XLeads." (verified). app.xleads.com CNAMEs to `awesome.realeflow.com` (Realeflow, an established real-estate-investor software company), suggesting a link to Realeflow (probable, not stated on the page). Founder: unknown. Country: USA (probable; US county data, USD).
- Industry served: real estate wholesalers and land investors (verified: "The all-in-one wholesaling software").
- Ideal customer: wholesalers who need lists, skip tracing, dialing, underwriting and dispositions in one login (verified).
- Type: vertical SaaS (verified).
- Core product: list pulling and skip tracing, triple-line dialer ("$1 per connected hour"), texting, CRM, OfferX AI underwriting (comps, repairs, offer), BuyBox cash-buyer matching, LandX (beta) lot data, and an official connector so Claude/ChatGPT/Grok can act in the CRM (verified, [homepage](https://xleads.com)).
- Problems it solves: paying for separate list, dialer, CRM and comping tools ("Most dialers add $150/mo. Ours is included") (verified).
- Pricing (verified, homepage, seen 2026-12-10): **Basic $97/mo or $972/yr; XPlan $249/mo or $1,999/yr** (OfferX and LandX on XPlan); dialer usage ~$1 per connected hour; "No free trial · No refunds · Cancel by email anytime".
- Acquisition: free YouTube walkthroughs ("Every screen, step by step, free on YouTube", @xleads), interactive demo on site (verified).
- Published numbers: "Trusted by over 14,000 wholesalers" (verified homepage claim; not a paying-customer count).
- GHL white-label evidence (verified): login.xleads.com CNAMEs to `whitelabel.ludicrous.cloud`; terms state "CRM functionality is provisioned through an XLeads-owned or XLeads-managed agency account" ([terms](https://xleads.com/terms-of-service)) — i.e. each customer gets a sub-account under XLeads' agency.
- Facebook page: none linked.
- How it differs: GHL is only the CRM layer inside a data-heavy proprietary product (property data, AI underwriting); value is the data, not the automation.

### 25. Zeepo
- Website: https://www.zeepo.io (verified; login https://app.zeepo.io). zeepo.com does not resolve.
- Founder / country: unknown from pages read; USA (probable, US carriers and USD).
- Industry served: life-insurance agents/producers (verified: "BUILT FOR INSURANCE PRODUCERS"; IUL, Final Expense, Mortgage Protection, Annuities, Trucker GL).
- Ideal customer: independent life-insurance agents, including new agents who dial leads (verified).
- Type: vertical SaaS (verified).
- Core product: "Verified Producer" website on verifiedproducer.com subdomains, carrier portal quick links (Aetna, Americo, AIG, John Hancock, Mutual of Omaha, TransAmerica), dynamic call scripts, product-specific AI drip campaigns with AI appointment setting, dialer with power-dialer integration, ringless voicemail, digital financial inventory sheet (verified, [homepage](https://www.zeepo.io)).
- Problems it solves: slow follow-up, script anxiety for new agents, paper fact-finders (verified).
- Pricing (verified, [pricing breakdown](https://www.zeepo.io/pricingbreakdown), seen 2026-12-10): **Agent $97/month; Top Producer $197/month**; month-to-month; 5-day free trial with a card pre-authorisation; $5/month usage credit, numbers $1.05/month, SMS ~$0.0079 per segment.
- Acquisition: demo booking, free trial, testimonials, Facebook and YouTube (verified links); likely distributed through insurance agency hierarchies (inference, not confirmed).
- Published numbers: homepage counters (appointments booked, active producers, premiums written) rendered as "0+" in the captured text (JS counters), so the numbers could not be read.
- GHL white-label evidence (verified): app.zeepo.io CNAMEs to `app.msgsndr.com` and its login page loads `appcdn.leadconnectorhq.com`; a competitor (Agent CRM) also states Zeepo is built on GoHighLevel ([Agent CRM blog](https://blog.agent-crm.com/agent-crm-vs-zeepo/), competitor source).
- Facebook page: https://www.facebook.com/zeepocrm (verified link).
- How it differs: deep insurance-specific workflow (carrier links, scripts, fact-finder) rather than generic automation.

### 26. Zip360
- Website: https://zip360.co.za, which now redirects to https://uk.zip360.co.uk (verified; login https://app.zip360.co.za). zip360.com is a parked domain for sale.
- Company / founders: "a UK-registered, owner-run business"; "first launched in South Africa"; founders/owners Cindy (platform and operations) and Tienie (member support), both "Based in South Africa" (verified, [about](https://uk.zip360.co.uk/about)). Country: South Africa origin, UK-registered.
- Industry served: aspiring web designers / side-hustlers who build websites for small businesses (verified: "Build Websites with AI & Earn Monthly"; "Join 200+ members already building their business").
- Ideal customer: people seeking extra or replacement income (testimonial: "I struggled to find employment and now this is my full-time job. 46 websites so far") (verified).
- Type: education business + reseller SaaS (hybrid; "website business in a box") (verified).
- Core product: website builder with templates and AI Studio (prompt-based sites), "Website Pro" client-project system, finding-clients training, learning area, community; also builds sites for businesses directly (verified).
- Problems it solves: lack of income/employment; not knowing how to find web-design clients (verified).
- Pricing: **not public** ("Get Starter/Pro/AI Pro Pricing" buttons; plans Starter, Pro, AI Pro) — seen 2026-12-10.
- Acquisition: free course, WhatsApp community, Facebook, LinkedIn, member income testimonials with an earnings disclaimer (verified).
- Published numbers: "200+ members" (verified homepage claim). That is far below 1,000; the Diamond sub-account count likely includes members' client sites (inference).
- GHL white-label evidence (verified): app.zip360.co.za CNAMEs to `whitelabel.ludicrous.cloud`; site built on GHL.
- Facebook page: https://facebook.com/share/1G5RChLhQm/ (share link on homepage, verified).
- How it differs: sells a website-reseller side hustle; each member creates many client sub-accounts, which is a fast way to pile up sub-accounts without many paying end customers.

### 27. Zolutium™
- Website: https://zolutium.com (redirects to /es) (verified; login https://app.zolutium.com).
- Country: Ecuador (verified via press quotes on homepage: "Zolutium se corona #1 en Startup World Cup Ecuador" citing Forbes Ecuador; "Startup ecuatoriana Zolutium competirá por USD 1 millón en Silicon Valley tras ganar Startup World Cup Ecuador 2026"). Founder: unknown from pages read.
- Industry served: horizontal — Latin American SMBs selling over WhatsApp/social (verified: "La App de IA #1 para Vender, Atender y Agendar Clientes 24/7 por WhatsApp, Redes Sociales y Llamadas"; testimonials from Mexico and Colombia).
- Ideal customer: small businesses in LATAM (and Spanish speakers in the US/Europe) that need 24/7 WhatsApp response and booking (verified).
- Type: horizontal SaaS, AI-agent-first (verified).
- Core product: "Zolu" AI agent that answers customers, books appointments and takes payments across WhatsApp, social and voice calls; conversational business management ("Habla con Zolu"); social planner; LATAM payments (verified, homepage).
- Problems it solves: slow responses losing sales; reactivating past customers (verified).
- Pricing: **not captured** (the "precios" link redirected to a comparison page without a price list; seen 2026-12-10) — treat as not public.
- Acquisition: free webinars, WhatsApp sales contact, WhatsApp community, YouTube (@zolutium), startup competition PR (Forbes Ecuador, Revista Ekos) (verified).
- Published numbers: "40.000 clientes felices en 25 países" / "+40.000 clientes" (verified homepage claim; not independently verified; not a paying-customer audit).
- GHL white-label evidence (verified): app.zolutium.com CNAMEs to `app.msgsndr.com`.
- Facebook page: https://www.facebook.com/zolutium (verified link).
- How it differs: rebranded as an AI salesperson ("Zolu") rather than as a CRM; heavy PR/startup-competition positioning in a Spanish-speaking market.

### Inferences
- The dominant pattern in this slice is "GoHighLevel rebranded for one audience", where the audience is defined either by profession (property investors, loan officers, insurance agents, tutors, videographers, gyms, musicians) or by country/language (Netherlands, Italy, India, Australia, Spain, South Africa, Brazil, Ecuador).
- $97/month is the modal entry price (SalesProcess, Squadd PRO €97, Tekmatix Starter US$97, UNIK360, Vidlead, XLeads Basic, Zeepo Agent, Automatic Appointment Funnel, StreetTeam software), almost always with usage (SMS/email/AI) billed on top.
- Two GHL white-labels are leaving or hiding GHL (The LO Portal moving to its own "Viato"; StreetTeam no longer shows GHL on its site), and one closed to new customers (RainmakerAI). Scale on GHL can push operators to own their stack.

### Gaps
- Wealthery and White Cloud LLC: no reliable identification (see entries 20 and 23 for what was tried).
- Prices not public for Propernetics, RECODemand (quoted per engagement), RainmakerAI (closed), ScaleTutor (checkout only), Wealthy CRM (application), Zip360 (gated), Zolutium (not found); Synamate monthly price and one Squadd tier not captured.
- Founders not found for Propernetics, RainmakerAI, REI Reply, SalesFlow BV, Squadd, The LO Portal, UNIK360, Vidlead, WeSales, XLeads, Zeepo, Zolutium, Van-X, RoasFunnels (third-party claim only). LinkedIn was not searched (login wall).
- Customer counts are all self-reported marketing claims; none was independently audited. No Trustpilot/G2 deep-dive was done beyond search snippets.

## Key Question 2: Which companies are vertical vs horizontal, and which verticals recur?

### Takeaway
Of 27: 14 vertical (single audience), 10 horizontal, 3 unknown. Real estate and mortgage is by far the biggest recurring vertical (6 companies: Propernetics, REI Reply, Wealthy CRM, XLeads for investors/wholesalers; RECODemand for agents and loan officers; The LO Portal for loan officers). Every other vertical appears once: gyms (PushPress Grow), life insurance (Zeepo), tutors (ScaleTutor), videographers (Vidlead), musicians (StreetTeam), pay-per-call affiliates (UNIK360), marketing agencies (Automatic Appointment Funnel), website-reseller side hustlers (Zip360).

### Cited Findings
- Real estate investors/wholesalers: Propernetics ("doing deals", property websites — [site](https://propernetics.com)); REI Reply ("Built for Investors", $99/mo — [site](https://reireply.com)); Wealthy CRM ("Motivated Seller Leads, Software, Coaching, and Capital" — [site](https://wealthyinvestor.com)); XLeads ("The all-in-one wholesaling software", "over 14,000 wholesalers" — [site](https://xleads.com)).
- Agents and mortgage: RECODemand ("client-acquisition systems for real estate and mortgage professionals" — [about](https://www.recodemand.com/about-us)); The LO Portal ("Mortgage CRM", free — [site](https://theloportal.com)).
- Gyms: PushPress Grow ($329/mo add-on to gym software — [Grow](https://www.pushpress.com/products/grow)).
- Life insurance: Zeepo ("BUILT FOR INSURANCE PRODUCERS", $97/$197 — [site](https://www.zeepo.io), [pricing](https://www.zeepo.io/pricingbreakdown)).
- Tutors: ScaleTutor ([site](https://www.scaletutor.com)); videographers: Vidlead Studio ([site](https://www.vidlead.com)); musicians: StreetTeam ([site](https://streetteam.fm)); pay-per-call affiliates: UNIK360 ([site](https://unik360.com)); agencies: Automatic Appointment Funnel ([offer](https://automaticappointmentfunnel.com/offer)); web-design side hustle: Zip360 ([site](https://uk.zip360.co.uk)).
- Horizontal, mostly country-localised: SalesFlow BV (NL, [pricing](https://salesflow.nl/pricing)), Squadd (Italy, [prezzi](https://squaddcrm.com/prezzi-e-prova-gratuita)), Synamate (India, [pricing](https://synamate.com/pricing)), Tekmatix (Australia, [pricing](https://tekmatix.com/pricing)), RoasFunnels (Spain, [site](https://roasfunnels.com/home)), Van-X Funnels (South Africa, [site](https://vanstudios.co.za/van-x-funnels-software)), WeSales (Brazil, [site](https://www.wesalescrm.com)), Zolutium (Ecuador/LATAM, [site](https://zolutium.com/es)); plus audience-led horizontals SalesProcess (Peng Joon — [plan](https://salesprocess.com/plan)) and Springboard (Perry Belcher — [pricing](https://springboardcrm.com/pricingspecial90day)).

### Inferences
- In this slice, "vertical" mostly means professions with a standard, repeatable sales motion (investor seller-lead follow-up, insurance dialing, loan-officer nurture, gym trial-to-member), where a pre-built snapshot can be sold at $97–$329/month.
- "Horizontal" winners win by geography/language rather than by industry: the same generic GHL feature set, translated and priced in local currency, with local support (WhatsApp, local hours).

### Gaps
- No home-services vertical (roofing, HVAC, plumbing, cleaning) appears in this slice as a dedicated white-label. Tekmatix markets to "Service & Trade Businesses" and "Local 'Bricks-and-Mortar' Businesses" as one of several segments ([site](https://tekmatix.com)), and UNIK360's pay-per-call customers often sell calls in home-service verticals (not stated on its site; inference).

## Key Question 3: Which look like home-services, local-service-business or other niches that could translate to a local market such as Omaha?

### Takeaway
Directly local-service models that could be run city-by-city: gyms/studios (PushPress Grow pattern), real estate agents and loan officers (RECODemand webinar method, The LO Portal CRM), life-insurance agents (Zeepo), tutors (ScaleTutor), videographers/wedding filmmakers (Vidlead) and general local SMBs with a human consultant (Squadd, Tekmatix). Real estate investor tools (REI Reply, XLeads, Propernetics) are national software plays, less local.

### Cited Findings
- Gyms/studios: CRM add-on priced at $329/mo; vendor claims "48% more leads per month" for Core+Grow gyms ([PushPress Grow](https://www.pushpress.com/products/grow)).
- Real estate agents and loan officers: webinar funnels quoted per engagement, one-time setup intensive or 12-month managed programs ([RECODemand pricing](https://www.recodemand.com/pricing)).
- Life-insurance agents: insurance-specific scripts, fact-finder and carrier links including Mutual of Omaha ([Zeepo](https://www.zeepo.io)).
- Local SMBs with a person attached: Squadd sells "un consulente dedicato" at €97–€197/month with setup included ([Squadd](https://squaddcrm.com)); Tekmatix sells Tekspert hours and verified-partner set-up ([partners](https://tekmatix.com/partners)).
- Local creatives: Vidlead combines a hire-a-video-pro marketplace with a $97/month CRM ([Vidlead](https://www.vidlead.com)).
- Tutors: tutor-specific funnels plus a 14-day challenge ([ScaleTutor](https://www.scaletutor.com)).

### Inferences
- Omaha fit (inference, not researched here): Omaha is home to Mutual of Omaha and a large insurance workforce, so a Zeepo-style insurance-agent CRM/automation offer has a natural local audience; gyms, real estate teams, loan officers and tutors exist in every metro. The other research notes in this folder (omaha_industry_size_demand.md) should be used to size them.
- The country-localisation pattern (Squadd, WeSales, Synamate) translates to a city as "local, in-person support": the product is commodity GHL; the differentiator is a named local human.

### Gaps
- No company in this slice publishes local-market (city-level) results, so whether these models work in a single mid-size US metro is not evidenced here.

## Key Question 4: Which models look replicable by a small operator with a lean budget?

### Takeaway
The cheapest-to-copy models are (1) a vertical snapshot SaaS for one profession at about $97/month, (2) "software + a dedicated local consultant" for local SMBs, and (3) a done-for-you, method-led vertical service (one acquisition method, one profession). Influencer-led bundles (SalesProcess, Springboard, Wealthy CRM, StreetTeam) and data-heavy products (XLeads, REI Reply) depend on assets a new operator lacks (audience, proprietary data).

### Cited Findings
- Vertical snapshot SaaS at $97–$197: Zeepo ([pricing](https://www.zeepo.io/pricingbreakdown)), Vidlead ($97/mo, [site](https://www.vidlead.com)), UNIK360 ($97/mo, [site](https://unik360.com)), REI Reply ($99/mo, [site](https://reireply.com)).
- Software + consultant: Squadd PRO €97/mo, MAX €197/mo, "Setup incluso", 900+ businesses claimed ([prezzi](https://squaddcrm.com/prezzi-e-prova-gratuita), [site](https://squaddcrm.com)); Tekmatix US$50–$349/mo with paid Tekspert hours and a referral-fee partner network ([pricing](https://tekmatix.com/pricing), [partners](https://tekmatix.com/partners)).
- Method-led vertical service: RECODemand (webinars for agents/lenders, quoted per engagement, "1,000+ Webinars launched" — [site](https://www.recodemand.com)).
- Embedded distribution: PushPress Grow sold to an existing gym-software customer base ([Grow](https://www.pushpress.com/products/grow)).
- Affiliate/reseller engines: Van-X affiliate program ([site](https://vanstudios.co.za/van-x-funnels-software)); RoasFunnels affiliates ([afiliados](https://afiliados.roasfunnels.com/)); SalesProcess "50% Recurring Commissions for LIFE" on annual ([plan](https://salesprocess.com/plan)); Synamate and Tekmatix affiliate portals.
- Sub-account inflation warning: Zip360 claims "200+ members" ([site](https://uk.zip360.co.uk)) yet is Diamond (1,000+ sub-accounts), consistent with members creating client sub-accounts; Automatic Appointment Funnel sells to agencies who in turn create client accounts ([offer](https://automaticappointmentfunnel.com/offer)).

### Inferences
- A lean operator can launch a vertical snapshot (one profession, pre-built pipelines, scripts, automations) on GHL's SaaS mode and price at $97–$197/month like Zeepo/Vidlead, with usage billed on top; the main cost is building the vertical templates and getting distribution.
- Diamond status is reachable through reseller/agency customers (Zip360, Automatic Appointment Funnel) without a large number of paying end businesses, so award tier is a weak proxy for revenue.

### Gaps
- No revenue, churn or paying-customer data was published by any company in this slice.

### Slice summary (27 companies)
- **By type (primary):** vertical SaaS product 8 (Propernetics, PushPress Grow, REI Reply, The LO Portal, UNIK360, Vidlead Studio, XLeads, Zeepo); horizontal SaaS 8 (SalesFlow BV, Squadd, Synamate, Tekmatix, RoasFunnels, Van-X Funnels, WeSales CRM, Zolutium); hybrid education/coaching + SaaS 7 (SalesProcess, Springboard, ScaleTutor, StreetTeam, Wealthy CRM, The Automatic Appointment Funnel, Zip360); vertical-specific agency 1 (RECODemand); SaaS with niche unknown 1 (RainmakerAI, closed to new customers); unknown 2 (Wealthery, White Cloud LLC). General agency: 0.
- **By industry:** real estate investors/wholesalers 4; real estate agents + mortgage 2; life insurance 1; gyms/fitness 1; tutors/education 1; videographers 1; musicians 1; pay-per-call affiliates 1; marketing agencies 1; web-design side hustle 1; horizontal SMB (by country/language) 8; horizontal online coaches/marketers (influencer-led) 2; unknown 3.
- **Countries:** USA 12 (several only probable), UK 2 (Propernetics, ScaleTutor), plus one each for Netherlands, Italy, India, Australia, Spain (probable), South Africa (Van-X), South Africa/UK (Zip360), Brazil, Ecuador; 4 unknown (SalesProcess, The Automatic Appointment Funnel, Wealthery, White Cloud LLC).
- **Most interesting models for a lean local operator:**
  1. **Zeepo pattern, vertical CRM for one profession at $97/$197** (insurance agents; carrier links, scripts, AI drips). Omaha has a large insurance workforce (inference).
  2. **Squadd pattern, "software at software price + a dedicated consultant"** (€97–€197 with setup included, 900+ businesses claimed): replace "Italian-language support" with "a named Omaha person".
  3. **RECODemand pattern, one proven acquisition method for one profession, done for you** (webinar funnels for agents and loan officers, quoted per engagement).
  4. **PushPress Grow pattern, embed in an existing vertical channel** (partner with a local gym network, franchise or association and sell the CRM as their add-on).
  5. **Vidlead pattern, marketplace/directory first, CRM second** (attract customers looking for a local provider, then sell the providers the software).
