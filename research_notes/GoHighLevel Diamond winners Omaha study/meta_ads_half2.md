# Meta (Facebook/Instagram) paid ads of GoHighLevel 2026 Diamond SaaSPRENEUR winners, half 2 (HL Accelerator to Zolutium)

STATUS: IN PROGRESS (incremental save). Checks run 2026-12-10 and 2026-12-11 (UTC).

## Access log (how the Ad Library behaved)
- 2026-12-10: Meta Ad Library loaded in headless Chromium (Playwright), but the results call (GraphQL `AdLibrarySearchPaginationQuery`) mostly returned `{"errors":[{"message":"Rate limit exceeded","code":1675004}]}`, and the page then showed "No ads match your search criteria". This is a false zero, not a real "no ads" result. The server-rendered page also returned `search_results_connection: {count: 0}` while rate-limited. The `m.facebook.com` host and `web.facebook.com` host gave the same rate limit (web. also redirected to a login verify page).
- 2026-12-11: a slow harvester (one exact-phrase keyword query per ~60 s, US, active ads, all categories) gets results for some queries and a rate-limit error for others. Only queries that returned real result data are reported as counts. Rate-limited queries are marked "not reached".

## Step 1 — Company identity (website and Facebook Page), checked 2026-12-11
Method: fetched candidate domains (curl + headless Chromium), read the title, hero copy and footer social links; "ghl:N" = count of HighLevel asset references (leadconnectorhq / msgsndr / filesafe.space) in the homepage HTML. [V] = the site names the brand and matches the award name; [P] = probable; [U] = unknown. The award page lists names only, so every name-to-site match is my identification.

| # | Award name | Website | FB Page (from site) | What it sells / to whom (from site copy) | ID |
|---|---|---|---|---|---|
| 1 | HL Accelerator | https://www.hlaccelerator.com | facebook.com/hlaccelerator | Automation training for Filipino freelancers/VAs ("Start Free") | V |
| 2 | iCash X | https://www.geticashx.com | none on site; ads run from Page "Cashflowkey" linking to geticashx.com | "Your AI bot for wholesale real estate", software $50/month | V |
| 3 | Ikonic Marketer | ikonicmarketer.com ("Coming soon.") | none | nothing public | U |
| 4 | IUL Insiders | https://iulinsiders.com | facebook.com/iulinsiders | IUL training, certification and leads for licensed financial professionals | V |
| 5 | IUL.org CRM | https://iul.org | none in HTML | Exclusive IUL leads + CRM for licensed life agents; "Get 200 Leads for $100"; "1,020+ Customers" | V |
| 6 | Ivorey™ | https://ivorey.io | none in HTML | All-in-one software for women-led expert businesses, "32+ countries" | V |
| 7 | KI CRM Assistent | not found (kicrm.de unconfigured) | — | — | U |
| 8 | Kourse OS | https://kourse.com | none | Course/Skool monetisation for creators with 10k+ followers (ghl:29) | P |
| 9 | Lead Game | https://leadgame.co | IG leadgame.co | Spanish-language all-in-one for entrepreneurs, 14-day free trial (ghl:57) | P |
| 10 | Lead Lynx LLC | https://leadlynx.ai | none | "All-in-one online marketing platform for local businesses" (ghl:5) | P |
| 11 | Leadfather | https://leadfather.io | none | Italian "Leadfather Holding": suite + AI + tax + launches for 850+ creators/coaches/agencies (ghl:30) | P |
| 12 | Leads For Life | https://leadsforlife.com | none in HTML | Life/health insurance leads (fresh from $20, aged from $2) + CRM | V |
| 13 | Level Up Pipeline | https://leveluppipeline.com | none in HTML | All-in-one lead gen/appointment platform, free trial | V |
| 14 | Makers Marketing Hub | https://makersmarketinghub.com | none in HTML | All-in-one for handmade/creative businesses ("The Makers University") | V |
| 15 | Mashore Method | not found (mashoremethod.com no response; web search found nothing) | — | — | U |
| 16 | Mastermind.com | https://mastermind.com | facebook.com/dgmastermindcom | Dean Graziosi's "turn your life experience into a business" (coaching/course creation) | V |
| 17 | Micro Farm Sites | https://microfarmsites.com | none | Website tool bundled free with The Freedom Farmers microgreens course | V |
| 18 | Mightypreneur | https://mightypreneur.com | none in HTML | Make-money-online for beginners, "10 Day Challenge", affiliate + AI products | V |
| 19 | Monetize Marketing | https://monetizemarketing.com | facebook.com/buziziclo (founder's profile) | Belgian (Charleroi) memberships/masterminds "turn your skills into income with AI" | V |
| 20 | New Home University | https://newhomeuniversity.com | IG newhomeuniversity | A Maryland new-construction home-buyer service; fit to a GHL SaaS brand is weak | P (low) |
| 21 | NIKO / thinkrr.ai | https://thinkrr.ai | facebook.com/profile.php?id=61556097532114 | AI voice agents for agencies, businesses, pharmacies | V |
| 22 | Notary Success Marketing Software | Loan Signing System (CRM at crm.notarysuccesspath.com; notarysuccesspath.com redirects to go.loansigningsystem.com) | facebook.com/loansigningsystem | All-in-one marketing/AI software built for notaries, bundled with training | V |
| 23 | OLSP System | https://olspsystem.com → OLSP Academy | none in HTML | Affiliate-marketing tools and training | V |
| 24 | Phantom | not identifiable (phantom.ai is a self-driving tech firm, not this) | — | — | U |
| 25 | Portal | not identifiable (generic name) | — | — | U |
| 26 | Product Camps | not found | — | — | U |
| 27 | Progreda | https://progreda.com | none in HTML | AI small-business automation all-in-one (ghl:55) | V |
| 28 | Propane | not identifiable (getpropane.com parked) | — | — | U |
| 29 | Propernetics | https://propernetics.com | none | "Push button business systems" for real-estate deal makers, demo booking | P |
| 30 | PushPress Grow | https://www.pushpress.com | facebook.com/pushpress | Gym management software (Grow = its marketing add-on) | V |
| 31 | RainmakerAI | https://rainmakerai.com | none in HTML | Lead capture + pre-built follow-up campaigns | P |
| 32 | RECODemand | https://www.recodemand.com | facebook.com/recodemand | Webinar client-acquisition systems for real estate agents and mortgage pros | V |
| 33 | REI Reply | https://reireply.com | facebook.com/reireply | "AI powered real estate marketing just $99" for investors (ghl:186) | V |
| 34 | RoasFunnels | not found (roasfunnels.com 404) | — | — | U |
| 35 | SalesFlow BV | https://salesflow.nl | none | Dutch all-in-one marketing/sales + LinkedIn automation, free trial (ghl:31) | P |
| 36 | SalesProcess | https://www.salesprocess.com | none | "SalesProcess™" all-in-one, 14-day free trial | P |
| 37 | ScaleTutor | https://www.scaletutor.com | none | All-in-one for online tutors, 14-day trial + "Funnel Fast Track Challenge" | V |
| 38 | Springboard | https://springboardcrm.com | none | All-in-one for copywriters/marketers, "start free for 90 days" | P |
| 39 | Squadd | https://squaddcrm.com | facebook.com/squaddcrm | Italian SMB all-in-one with AI and Italian support; site nav has a "GHL" item | P |
| 40 | StreetTeam CRM | not found (an iOS app "StreetTeam" for musicians exists; domain not found) | — | — | U |
| 41 | Synamate™ | https://synamate.com | none in HTML | AI marketing automation all-in-one, 14-day free trial | V |
| 42 | Tekmatix Pty Ltd | https://tekmatix.com | facebook.com/tekmatix | Australian all-in-one business platform (ghl:41) | V |
| 43 | The Automatic Appointment Funnel™ | not found | — | — | U |
| 44 | The LO Portal | https://theloportal.com | none | Mortgage (loan officer) CRM; site says it is moving to its own platform "Viato" | V |
| 45 | UNIK360 APP | https://unik360.com | facebook.com/unik360ppc | Pay-per-call training + 25 tools subscription | V |
| 46 | Van-X Funnels | not found | — | — | U |
| 47 | Vidlead Studio | https://www.vidlead.com | facebook.com/VIDLEADOFFICIAL | CRM for video professionals/filmmakers | V |
| 48 | Wealthery | not found | — | — | U |
| 49 | Wealthy CRM | wealthycrm.com redirects to https://wealthyinvestor.com | none in HTML | Real-estate investing: seller leads, software, coaching, capital | P |
| 50 | WeSales CRM | https://www.wesalescrm.com | none in HTML | Brazilian CRM + WhatsApp + AI, from R$147/month | V |
| 51 | White Cloud LLC | not found (whitecloudllc.com "Coming Soon") | — | — | U |
| 52 | XLeads | https://xleads.com | IG getxleads | All-in-one wholesaling software, Basic $97/mo, XPlan $249/mo | V |
| 53 | Zeepo | https://www.zeepo.io | facebook.com/zeepocrm | All-in-one sales platform for insurance agents | P |
| 54 | Zip360 | not found (zip360.com for sale) | — | — | U |
| 55 | Zolutium™ | https://zolutium.com | facebook.com/zolutium | Spanish-language AI CRM "Zolu", free webinars | V |

## Interim results (saved 2026-12-11 ~02:00 UTC, superseded by the per-company section below once complete)
- Data the Ad Library gives back, in order of completeness: (a) full ad cards (`collated_results`: Library ID, Page, start date, format, text, link, CTA); (b) the filter-facet call (`AdLibraryFilterContextProviderQuery`), which lists matching Pages with Page IDs and active-ad counts but no ad text; (c) the server-rendered "~N results" count only. Any of the three can be rate-limited independently.
- Exact-phrase keyword search is fuzzy (e.g. "Mastermind.com" returns "Wedding Business Mastermind" ads), so results are attributed only by Page name/Page ID and link domain matching the company's site.
- IUL.org CRM: Page "IUL.org" (ID 550247468166139, facebook.com/61571443265652), 14 active ads, verified.
- iCash X: Page "Cashflowkey" (ID 233732959831705), 3 active ads to geticashx.com, verified.
- Ivorey: Page "Ivorey" (ID 226172340578725) has 10 active ads matching "Ivorey" (facet count only, ad text not yet retrieved).
- Mashore Method: exact-phrase query returned no languages/pages in the facet call (a real zero for that phrase on 2026-12-11), but the company itself is unidentified.
