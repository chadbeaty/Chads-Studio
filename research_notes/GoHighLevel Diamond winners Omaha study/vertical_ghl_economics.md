# Economics and replicability of vertical GoHighLevel (white-label SaaS) businesses

Research date: 2026-12-10. Status labels: **verified** = read on an official/primary page this session; **probable** = a secondary source or search summary, consistent with other sources; **unknown** = not found or conflicting. Official data and anecdote are kept apart in each section. Every dollar figure is in USD.

## 1. What a reseller pays GoHighLevel per client (December 2026)

### Takeaway
The platform is cheap per client once spread across clients: $97/$297/$497 a month at the agency level. The real per-client costs are usage: Voice AI at about $0.06/min plus phone minutes, SMS at about $0.0075/segment plus carrier fees, and $10/mo per A2P campaign. Optional add-ons are where the bill grows: AI Employee $20–$97/mo per sub-account, HIPAA $297/mo, white-label app $497/mo.

### Cited Findings
**Agency plans (verified, official pricing page, fetched 2026-12-10)**
- Starter $97/mo or $970/yr. The FAQ puts the sub-account limit at 3. Unlimited is $297/mo ($4,970/yr), with unlimited sub-accounts and "pass-through billing for usage and add-ons". The $497/mo plan is now labelled **"Founder"** on the page ("Pro" in its FAQ; formerly "SaaS Pro"). It includes SaaS mode with unlimited reselling and lets you "rebill usage and add-ons" with your own markup. The page gives no fixed markup percentage. — [HighLevel pricing](https://www.gohighlevel.com/pricing)
- Anomaly: the page extract showed the $497 Founder plan's annual price as $2,970/yr, lower than Unlimited's $4,970/yr. That may be a promotion or an extraction error. **Unknown**, so re-check by hand before quoting. — [HighLevel pricing](https://www.gohighlevel.com/pricing)
- Add-ons as listed on the pricing page:
  - AI Employee Growth: $50/mo per sub-account
  - AI Employee Unlimited: $97/mo per sub-account
  - Branded Client Portal App: $49/mo per sub-account
  - **White-label mobile app: $497/mo**
  - **HIPAA compliance: $297/mo**
  - Dedicated email IP: $59/mo
  - Listings management: $30/mo per sub-account
  - Premium prospecting: $29/mo per sub-account
  - SEO (Search Atlas): $79/mo per sub-account
  - WhatsApp: $10/mo per sub-account
  - Premium support: $500/mo
  - WordPress hosting: from $10/mo per site

  — [HighLevel pricing](https://www.gohighlevel.com/pricing)

**AI Employee (verified, official help article, modified 2026-12-10)**
- Plans per sub-account per month:
  - Pay-per-use: $0/mo
  - Starter: $20/mo (only for agencies on the $497 Founder plan)
  - Growth: $50/mo, including 100 Voice AI minutes, 1,000 Conversation AI responses, unlimited Reviews AI (fair use) and 100 Managed Agent runs
  - Unlimited: $97/mo, with unlimited Voice AI, Conversation AI and Reviews AI (fair use) and 2,500 Managed Agent runs

  Phone-system charges apply on top on every plan. Flow Agents (Agent Studio) are always pay-per-use. — [AI Product Pricing Update](https://help.gohighlevel.com/support/solutions/articles/155000006652-ai-product-pricing-update)
- **Voice AI pay-per-use:** Voice Engine $0.045/min (since 2026-05-20), plus TTS $0.015/min (OpenAI TTS-1 / Cartesia Sonic 3). That is **$0.06/min before LLM tokens and phone charges**. ElevenLabs voices cost $0.035–$0.17/min. Speech-to-speech models are all-in at $0.10–$0.20/min. Formula: minutes × (engine + TTS) + LLM tokens + phone charges. — [AI Product Pricing Update](https://help.gohighlevel.com/support/solutions/articles/155000006652-ai-product-pricing-update)
- **Voice AI LLM rates** are per 1M tokens, for example GPT-5 Mini $0.25 and GPT-5 Nano $0.05. The table lists Claude 4.5 Sonnet twice, at $3.00 and $1.00, which is an inconsistency in the article. — same source
- **Conversation AI** is token-billed with no per-message price, for example GPT-5 Mini at $0.25 input / $2.00 output per 1M tokens. **Reviews AI** is $0.01 per AI-assisted reply sent. **Content AI** is included under fair use. **Workflow premium AI actions** are $0.01 per execution. **Workflow Pro** plans are Free/$10/$25/$50 a month for 100 lifetime / 10k / 30k / 65k executions. — same source
- The article itself warns that prices change and that in-app pricing should be confirmed. — same source

**LC Phone (verified, official, modified 2026-10-12)**
- Numbers: local $1.15/mo, toll-free $2.15/mo.
- SMS: $0.00747 per segment, inbound or outbound (US/CA).
- MMS outbound: $0.022.
- Voice outbound: $0.0166/min.
- Voice inbound: $0.01165/min (toll-free inbound $0.0198, forwarded $0.02). Calls round up to full minutes.
- Recording $0.0025/min, storage $0.0005/min/month, transcription $0.024/min.
- Number validation $0.005, name lookup $0.01.

— [LC Phone Pricing & Billing Guide](https://help.gohighlevel.com/en/support/solutions/articles/48001223556)
- **Rebilling:** agencies set a resell multiplier under Agency View → Reselling. When rebilling is on, pass-through charges (A2P, carrier fees, Verified Caller ID) carry a 5% location-level markup before the agency multiplier. HighLevel's own example: a $10 carrier fee becomes $10.50, and $21.00 at a 2x multiplier. — same source

**A2P 10DLC (verified, official, modified 2026-11-10)**
- One-time registration (brand, vetting and fast track):
  - Sole Proprietor $22.50 (1 number, 3,000 segments/day)
  - Low-Volume Standard $22.50 (6,000/day)
  - High-Volume Standard $64.00 (600,000/day)
  - Each additional campaign: $15 vetting
- Monthly campaign fee:
  - Standard: $10/mo
  - Low-Volume Mixed: $1.50/mo (up to 2,000 T-Mobile segments/day)
  - Sole-Prop: $2/mo
- All fees are pass-through with "no markup from HighLevel".

— [A2P 10DLC Messaging Fees](https://help.gohighlevel.com/support/solutions/articles/155000005200)
- Carrier per-segment surcharges were **not shown** on the official page. A third-party guide lists AT&T $0.0035, T-Mobile $0.0045 and Verizon $0.0050 per outbound segment. **Probable.** — [AutoGen CRM SMS pricing guide](https://autogencrm.com/gohighlevel-sms-pricing/)
- An older version of the official brand-registration article (modified March 2026) listed $24.49875 for low volume and $71.90625 for high volume. The November 2026 article's $22.50/$64 supersedes it. — per search summary of [A2P Standard Brand Registration](https://help.gohighlevel.com/support/solutions/articles/48001225526-lc-phone-system-trust-center)

**HIPAA (verified price; scope partly unknown)**
- $297/mo, agency-wide, and it cannot be cancelled once bought. It covers a BAA, ePHI encryption, audit logs and MFA. After the BAA is signed, each sub-account needs a manual toggle (Advanced Settings), and that toggle can't be undone. Sources conflict: an older article version said activation was automatic. — [HIPAA Compliance With HighLevel](https://help.gohighlevel.com/support/solutions/articles/48000983084)

**Snapshot marketplace:** not researched in this session. **Unknown.**

### Inferences
- Platform share per client is roughly $297/N on Unlimited, or $497/N on Founder (SaaS mode plus automatic rebilling): about $30 at 10 clients and $10 at 30. SaaS mode is worth its extra $200/mo because Stripe rebilling recovers usage plus markup automatically and unlocks the $20 AI Employee Starter tier.
- For a client with fewer than ~800–1,600 Voice AI minutes a month, pay-per-use beats AI Employee Unlimited: $97 ÷ $0.06 ≈ 1,617 minutes before phone and LLM charges. Growth ($50) covers only 100 minutes.
- HIPAA's $297/mo is a fixed cost for the whole agency, not per client. It only pays off with several healthcare clients.

### Gaps
- LC Email per-1,000 price, the white-label mobile app's detailed terms, snapshot marketplace pricing, and whether Voice AI and Conversation AI are covered under the HIPAA BAA. None were found this session.

## 2. What vertical GHL brands and done-for-you AI receptionist agencies charge

### Takeaway
Vertical GHL SaaS brands cluster at **$97–$349/mo** self-serve, with premium "AI contact center" tiers around **$297/mo plus about a $997 setup fee**. Done-for-you AI receptionist and missed-call offers range from **$20–$100/mo** (software) to **$300–$500/mo plus $150–$1,500 setup** (done-for-you). Public guarantees are rare and usually limited to setup time.

### Cited Findings
**Vertical GHL SaaS (mostly vendor or third-party pages; probable unless noted)**
- **Agent CRM** (insurance agents, built on HighLevel per its own blog): Starter $97/mo and Pro $197/mo, month-to-month, 14-day trial. Vendor marketing. — [Agent CRM blog](https://blog.agent-crm.com/?p=2835)
- **REI Reply** (real-estate investors): Basic $99/mo or $999/yr. The **AI Contact Center** upgrade costs a $997 one-time setup (including the first month), then $297/mo. — [Real Estate Skills review](https://www.realestateskills.com/blog/rei-reply)
- **PushPress Grow** (gyms): most sources put Grow at **$329/mo on top of a Core plan** (Core $159 Pro / $229 Max per Costbench, checked 2026-10-30). One vendor page puts the full bundle near $559/mo, and one competitor review says Grow is about $119/mo. **Conflicting.** — [Costbench](https://costbench.com/software/gym-management/pushpress/), [Wodify](https://www.wodify.com/blog/pushpress-pricing-plans), [Optimized Growth](https://optimizedgrowth.com/gyms/blog/pushpress-review-for-gym-owners/)
- **Tekmatix** (Australian white-label GHL): $97 / $149 / $349 tiers in USD (AUD also shown). The sources look 1–2 years old. **Probable, dated.** — [Tekmatix pricing](https://tekmatix.com/pricing), [SoftwareFinder](https://softwarefinder.com/crm/tekmatix)
- Not found this session (**unknown**): The LO Portal, Notary Success, Clean Biz Network, IUL Insiders, Synamate, XLeads, a Credit Repair Cloud GHL product, roofing/propane-type GHL brands. Also unconfirmed: whether PushPress Grow and REI Reply run on HighLevel (widely reported, not verified here).

**Done-for-you AI receptionist and missed-call offers (search summaries of vendor and roundup pages; probable)**
- Software tiers: Rosie basic $49/mo for 250 minutes; Callbook "Lite" $19.99/mo (missed-call text only); Sameday $449/mo for 500 minutes, set up for you; Smith.ai (AI plus humans) $292.50/mo for 30 calls to $1,950/mo for 300 calls. — [Techloy roundup](https://www.techloy.com/8-best-ai-receptionists-for-home-services-in-2026/), [Callbook cost guide](https://getcallbook.com/ai-receptionist-cost)
- Text-only missed-call tools "typically $99–$300/mo". One vendor charges $79/mo after a one-time setup fee. — [Main St Automation cost guide](https://mainstautomation.com/guides/missed-call-text-back-cost/), [CriticNest](https://criticnest.com/best-missed-call-text-back-software)
- Setup fees: "$50–$200" in one guide, "$150–$250 typical for done-for-you" in another. A custom AI receptionist build is quoted at **$497/mo plus $1,500 setup**. — [GrowUrBiz](https://www.growurbiz.com/ai-receptionist-cost-small-business/), [Main St Automation](https://mainstautomation.com/guides/missed-call-text-back-cost/)
- Guarantee example: "Live in 14 days or your setup fee back". No performance guarantees (booked-job or lead minimums) were found. — [Main St Automation](https://mainstautomation.com/guides/missed-call-text-back-cost/)
- Several roundups are written by vendors ranking themselves. Treat the rankings as marketing. — [CriticNest](https://criticnest.com/best-missed-call-text-back-software)

### Inferences
- A lean Omaha operator selling done-for-you work can credibly price **$297–$497/mo plus a $500–$1,500 setup fee**, in line with REI Reply's AI tier and custom AI receptionist builds. That is well above the $20–$100 self-serve AI receptionist apps, so the offer has to sell setup, local service and results tracking, not "AI answers calls".
- Self-serve vertical SaaS at $97–$197 needs volume (hundreds of accounts) and national marketing. At Omaha scale, done-for-you pricing is the realistic model.

### Gaps
- Contract terms (month-to-month vs. 6–12 month) for done-for-you agencies, and exact prices for the unfound brands. Each needs a direct visit to its pricing page.

## 3. Churn and retention evidence

### Takeaway
No audited churn data for GHL agencies was found. Consultant benchmarks say **3–5% monthly logo churn is good** and **10%+ is a problem**. Independent SaaS benchmarks for low-price SMB software (ChartMogul) put median monthly churn around **3.5–6%**. Plan on losing **about 30–50% of clients a year** unless onboarding and visible ROI are strong.

### Cited Findings
**Benchmark data (more rigorous)**
- ChartMogul: products with ARPA (average revenue per account) under $100/mo should target gross MRR churn below 3.5% a month (below 2.5% above $100). — [TechCrunch / ChartMogul](https://techcrunch.com/2022/04/20/study-up-on-churn-rate-basics-to-set-customer-and-revenue-benchmarks/) (2022)
- ChartMogul: median monthly customer churn is about 6.1% for the lowest ARPA band (under $25). — [ChartMogul](https://chartmogul.com/blog/good-customer-churn-rate/)
- SaaStr: true SMB SaaS often churns about 3% a month "almost no matter what you do". — [SaaStr](https://www.saastr.com/the-challenge-with-smb-saas-high-growth-can-only-mask-high-churn-for-just-so-long/)

**GHL-specific (anecdotal, consultant or affiliate sites)**
- Monthly logo churn bands: under 3% strong, 3–6% normal, 6–10% concerning, over 10% a real problem. — [GoCSM benchmarks](https://gocsm.com/guides/gohighlevel-agency-churn-benchmarks)
- Well-onboarded SaaS-mode clients churn 2–5% a month; poorly onboarded ones 15–25%. Unsourced. — [HL Growth Partner](https://hlgrowthpartner.com/post/gohighlevel-saas-mode-churn-reduce-cancellations-2026)
- Case-study claims (15% → 6% monthly, 8.5% → 4.5%) are marketing material with no stated method. — [VIDA Digital](https://vidadigitalsolutions.com/blog/agency-lost-clients-saas-mode-gohighlevel-saved-business), [GHL retention blog](https://ghl-services-playbooks-automation-crm-marketing.ghost.io/gohighlevel-client-retention-5-simple-strategies-to-cut-churn-by-40-2/)
- No r/gohighlevel threads came up in searches. **Unknown** whether public founder churn figures exist for AI receptionist products specifically.

### Inferences
- At 5% monthly churn about 46% of a cohort is lost in a year (0.95^12 ≈ 0.54 kept). At 3% about 31% is lost. Use 4–6% monthly in planning. A setup fee recovers acquisition cost early, and annual prepay reduces churn.
- AI receptionist and missed-call services tie directly to recovered revenue, so monthly ROI reporting (calls answered, jobs booked) is the main retention lever. This is inference, not measured.

### Gaps
- No audited churn figures from any named vertical GHL brand or AI receptionist company.

## 4. Per-client operating cost model (worked examples)

### Takeaway
With HighLevel's published rates, a typical home-service client costs about **$45–$70/mo in usage plus $10–$30 platform share**. A dental or med-spa client costs about **$75–$100/mo in usage plus a $99–$149 practice-software connector plus a share of $297 HIPAA**. At $297–$497/mo pricing, gross margin before labour is roughly 75–85% for trades and 35–65% for dental, depending on how many healthcare clients share the HIPAA fee.

### Cited Findings
Rates used: LC Phone inbound $0.01165/min, recording $0.0025/min, transcription $0.024/min, local number $1.15, SMS $0.00747/segment ([LC Phone guide](https://help.gohighlevel.com/en/support/solutions/articles/48001223556)). Carrier fees about $0.004/segment average ([AutoGen CRM](https://autogencrm.com/gohighlevel-sms-pricing/), probable). A2P $10/mo standard campaign plus $22.50 once ([A2P fees](https://help.gohighlevel.com/support/solutions/articles/155000005200)). Voice AI $0.06/min plus LLM, Reviews AI $0.01/reply ([AI pricing](https://help.gohighlevel.com/support/solutions/articles/155000006652-ai-product-pricing-update)). HIPAA $297/mo ([HIPAA](https://help.gohighlevel.com/support/solutions/articles/48000983084)). Open Dental connector $99/mo and Dentrix $149/mo per instance (Variance InfoTech, third-party) ([Variance](https://www.varianceinfotech.com/open-dental-gohighlevel-integration), probable).

**Example A: home-service contractor.** 300 calls/mo, 3-minute average, 25% missed (75 calls) answered by Voice AI, 500 outbound SMS segments, 20 AI review replies.

| Line | Calculation | Monthly |
|---|---|---|
| Voice AI minutes (75 × 3) | 225 × $0.06 | $13.50 |
| Voice AI LLM tokens | assumption, small model | ~$1–3 |
| Inbound phone minutes (all calls) | 900 × $0.01165 | $10.49 |
| Call recording | 900 × $0.0025 | $2.25 |
| Transcription (optional) | 900 × $0.024 | $21.60 |
| Local number | 1 × $1.15 | $1.15 |
| SMS, base | 500 × $0.00747 | $3.74 |
| SMS, carrier fees (probable) | 500 × ~$0.004 | ~$2.00 |
| A2P campaign | standard | $10.00 |
| Conversation AI (SMS replies) | token-based, assumption | ~$1–3 |
| Reviews AI | 20 × $0.01 | $0.20 |
| **Usage subtotal** | | **≈ $45 (≈ $67 with transcription)** |
| Platform share | $297–$497 ÷ 10–30 clients | $10–50 |
| Support labour | assumption 1–2 h/mo | owner time |

**Example B: dental or med-spa practice.** 600 calls/mo, 3-minute average, 20% missed (120 calls) answered by AI, 1,500 SMS segments (reminders, recall, reactivation).

| Line | Calculation | Monthly |
|---|---|---|
| Voice AI | 360 min × $0.06 | $21.60 |
| Voice AI LLM | assumption | ~$2–4 |
| Inbound phone minutes | 1,800 × $0.01165 | $20.97 |
| Call recording | 1,800 × $0.0025 | $4.50 |
| Number | | $1.15 |
| SMS, base | 1,500 × $0.00747 | $11.21 |
| SMS, carrier fees (probable) | 1,500 × ~$0.004 | ~$6.00 |
| A2P campaign | | $10.00 |
| Conversation AI | assumption | ~$2–5 |
| **Usage subtotal** | | **≈ $80–85** |
| Practice-software connector (Open Dental / Dentrix) | third-party | $99–149 |
| HIPAA share | $297 ÷ number of healthcare clients | $30–297 |
| **All-in hard cost** | | **≈ $210–530** |

### Inferences
- **Trades:** at a $397/mo price with 20 clients, hard cost is about $60–$85 (78–85% gross margin) before support time. Labour, not software, is the main cost.
- **Dental / med spa:** the first healthcare client carries the full $297 HIPAA fee. Healthcare only makes sense once 3–5 practices share it, or priced at $697+/mo. Med spas that don't bill insurance may still handle PHI. Legal review needed (not researched).
- With SaaS-mode rebilling at a 1.5–2× multiplier, usage itself becomes a profit line.

### Gaps
- LC Email rates; real-world LLM token counts per call; measured support hours per client (no source found). Example volumes are illustrative assumptions, not benchmarks.

## 5. What works out of the box vs. what needs custom development

### Takeaway
Most of the "revenue leak" offer can be built with no custom code: missed-call text-back, Voice AI receptionist, Conversation AI, review requests and Reviews AI, reactivation campaigns, calendars, pipelines and reporting. Custom work (or a paid third-party connector) is needed for job and practice-management integrations (ServiceTitan, Housecall Pro, Dentrix, Open Dental, Mindbody), custom dashboards and compliance controls. **Correction to an earlier note: HighLevel now documents a Workflows API with create, edit and publish, but it is a private beta.**

### Cited Findings
- Out of the box: AI Employee covers Voice AI (inbound, outbound, widget), Conversation AI, Reviews AI, Content AI, Workflow AI, Knowledge Base and Calendar AI. — [AI Product Pricing Update](https://help.gohighlevel.com/support/solutions/articles/155000006652-ai-product-pricing-update)
- **Workflows API:** HighLevel's help article documents `POST /workflows/` (create), plus retrieve, modify steps, publish and delete. It says the sub-account must have access to the **Workflows API private beta** and the right scopes in a Private Integration. **Verified that it exists; general availability unknown.** — [Workflows API: create, publish and monitor](https://help.gohighlevel.com/support/solutions/articles/155000009502-workflows-api-create-publish-and-monitor-workflows-by-api). This contradicts the repo note "GoHighLevel has no API for building workflows" (CLAUDE.md), which should be re-checked.
- Home services: one guide reports a two-way Jobber client sync in the HighLevel marketplace, and Housecall Pro actions that need a premium Housecall plan and a Full Access API key. No HighLevel connector for **ServiceTitan** was found. **Probable.** — [Retention Express](https://retentionexpress.com/feeds/blog/home-service-business-crm-integration)
- Dental: Variance InfoTech sells a GHL Marketplace connector with two-way patient, appointment, provider and payment sync. Pricing per one comparison: Open Dental $99/mo, Dentrix $149/mo. GHL Dental (DrDDS) lists Dentrix, Eaglesoft and Open Dental. Smart Sync One lists Dentrix, Ascend, Open Dental, Eaglesoft, Curve and Denticon (price unpublished). Keragon reportedly covers Open Dental with a BAA. No native HighLevel sync is documented. **Probable.** — [Variance InfoTech](https://www.varianceinfotech.com/open-dental-gohighlevel-integration), [Autoesta](https://autoesta.com/gohighlevel/dentists/)

### Inferences
- Trades on Jobber or Housecall Pro: workable with marketplace or Zapier connections. ServiceTitan shops (larger contractors) need custom middleware or should be avoided at first.
- Dental: workable through a $99–$149/mo third-party connector, which removes the need for custom code but adds cost and dependence on another vendor.
- Mindbody (gyms, med spas), credit-repair software and loan origination systems were not researched. **Unknown.**

### Gaps
- Official HighLevel marketplace listings weren't fetched directly. Workflows API general-availability date unknown. Snapshot-import API behaviour not researched.

## 6. Sales difficulty, acquisition cost and expansion

### Takeaway
No reliable public figures were found this session for customer acquisition cost or cold-outreach response rates by vertical. The evidence that national vertical brands scale is indirect: vertical GHL brands sell self-serve nationally at $97–$349 (section 2).

### Cited Findings
- Vertical brands publish national self-serve pricing and free trials (for example Agent CRM's 14-day trial and month-to-month terms), which suggests a product-led national motion once the playbook works. — [Agent CRM blog](https://blog.agent-crm.com/?p=2835)

### Inferences
- An Omaha operator can start done-for-you locally, then package the proven snapshot into a vertical brand with a national self-serve tier. That is the path REI Reply (base plus AI upgrade) and Agent CRM appear to follow.

### Gaps
- Acquisition cost, trade associations, Facebook groups, trade shows and referral-partner economics by vertical: **not researched this session (unknown)**. They need their own pass.

## 7. Compliance and regulatory risk

### Takeaway
SMS needs A2P 10DLC registration and documented consent. The FCC's stricter one-to-one consent rule was **vacated** in January 2025. Nebraska and Iowa are one-party-consent states for call recording, but calls that cross state lines can bring in all-party rules. Healthcare needs HighLevel's $297/mo HIPAA add-on and a BAA. Credit-repair, insurance, mortgage and real-estate (RESPA) rules were not verified this session.

### Cited Findings
- On 2025-01-24 the Eleventh Circuit (*Insurance Marketing Coalition v. FCC*) vacated the FCC's TCPA "one-to-one consent" and "logically and topically related" rules before they took effect, and sent the case back to the FCC. No later developments were found. — [Morrison Foerster](https://www.mofo.com/resources/insights/250130-eleventh-circuit-vacates-fcc-s-tcpa-one-to-one-consent-rule), [Kelley Drye](https://www.kelleydrye.com/viewpoints/blogs/ad-law-access/eleventh-circuit-vacates-tcpa-11-consent-rule)
- A2P 10DLC registration fees and monthly campaign fees are pass-through from The Campaign Registry and the carriers. — [HighLevel A2P fees](https://help.gohighlevel.com/support/solutions/articles/155000005200)
- Nebraska is one-party consent (Neb. Rev. Stat. § 86-290), and so is Iowa (Iowa Code § 808B.2). Calls with all-party-consent states such as California or Illinois may fall under the stricter law. — [RCFP Nebraska](https://www.rcfp.org/reporters-recording-guide/nebraska/), [RCFP Iowa](https://www.rcfp.org/reporters-recording-guide/iowa/)
- HighLevel HIPAA: $297/mo, BAA, cannot be cancelled once bought, per-sub-account toggle. — [HighLevel HIPAA](https://help.gohighlevel.com/support/solutions/articles/48000983084)

### Inferences
- Announcing that calls may be recorded and handled by AI is the safe default even in one-party states, because callers may be in other states. This is inference, not legal advice.
- Credit repair, insurance or IUL, mortgage and RESPA are the riskiest verticals for an operator who isn't a lawyer. Home services carry the lowest regulatory risk.

### Gaps
- Not verified this session: CROA's advance-fee rules for credit repair, insurance and mortgage marketing rules (state Departments of Insurance, NMLS), RESPA Section 8 for real-estate referral flows, whether the FCC acted on remand after January 2025, and whether HighLevel's Voice AI and Conversation AI are covered by the BAA.
