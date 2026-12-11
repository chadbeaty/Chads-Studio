# Meta (Facebook/Instagram) paid ads of GoHighLevel 2026 Diamond SaaSPRENEUR winners, half 1 (2CLICKS.COM LLC to Hexona Systems)

STATUS: IN PROGRESS (incremental save). Checks run 2026-12-10 and 2026-12-11 (UTC).

## Access log (how the Ad Library behaved)
- 2026-12-10: the public Ad Library (https://www.facebook.com/ads/library/) loaded in headless Chromium (Playwright) without login. The HTTP status was 403 but the page rendered and returned results (e.g. a keyword search showed "~84 results"; Credit Repair Cloud's Page view showed "~30 results").
- 2026-12-11: results became intermittent. The same Page URL returned "No ads match your search criteria" on one load and "~30 results" on the next (Credit Repair Cloud, Agent CRM). The half-2 team logged the cause as the results query returning `"Rate limit exceeded"` (code 1675004). A "No ads match" screen is therefore NOT treated as a real zero unless the load had no rate-limit error and Meta's own data said `count: 0`. Scraper: up to 5 fresh loads per Page with 25-40 s back-off after a rate-limit error.
- facebook.com Page profiles (e.g. facebook.com/centerfyai) redirect to a login wall, so Page IDs were found through the Ad Library's own advertiser typeahead (which returns page_id, name, alias, Instagram handle) and matched to the Page URL linked from the company's website.

## Step 1: company identity and Facebook Page (website identification reused from the slice-1/slice-2 company database, re-checked where noted)
Labels: [V] verified (the website links that exact Page, or the Page's alias/Instagram handle matches the site's own social link), [P] probable (name, alias or Instagram handle matches but the site does not link the Page), [U] unknown. "Page ID" comes from the Ad Library typeahead. Ad Library URL pattern checked for every Page ID: `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&media_type=all&search_type=page&view_all_page_id=<ID>`.

| # | Award name | Website (source: company DB slices 1-2, re-fetched 2026-12-10) | Facebook Page used for the Ad Library | Page ID | ID |
|---|---|---|---|---|---|
| 1 | 2CLICKS.COM LLC | https://2clicks.com | none (footer links are bare facebook.com/ placeholders); typeahead found no "2Clicks" Page | — | U |
| 2 | 3A3R Builder | not found (3a3r.com returns a Cloudflare 520 error) | — | — | U |
| 3 | Adexo | not identified (adexo.io is a publisher ad-revenue tool, adexo.co a Colombian signage firm) | weak name match "Adexo" (alias adexoai) checked anyway | 102788478074541 | U |
| 4 | Adwizar | https://adwizar.com | facebook.com/AdwizarInc ("Adwizar", 251,733 likes, IG adwizarluxury) | 1396861537072907 | V |
| 5 | Agent Autopilot LLC | https://agentautopilot.com (ACTIVAI by Agent Autopilot) | "Agent Autopilot", alias agentautopilot, IG agentautopilot.activai (not linked from site) | 103282081483797 | P |
| 6 | Agent CRM | https://www.agent-crm.com | facebook.com/AgentCRMApp ("Agent CRM: AI-Powered Sales+Marketing Software") | 107079402127009 | V |
| 7 | AHA Innovations | https://www.aha-innovations.com | facebook.com/ahainnovationsofficial (12,587 likes) | 470834312780809 | V |
| 8 | AI4B CRM | probable aiforbusiness.com (DB slice 1, [P]) | site links only a Facebook group; no matching Page found | — | U |
| 9 | AIOM | probable aiom.co / aiom.ai (DB [P]) | none linked; typeahead found no matching Page | — | U |
| 10 | AutomaticSales.ai | https://automaticsales.ai | none linked; typeahead found no matching Page | — | U |
| 11 | Automator AI by BotBuilders | https://automator.ai (a BotBuilders product) | "BotBuilders" Page (alias BotBuilders, IG botbuilders, 23,142 likes); automator.ai links no Page | 115072250325640 | P |
| 12 | Bramify | https://bramify.com | none linked; typeahead "Bramify" only a 2-like clothing store | — | U |
| 13 | Buildable | https://buildable.co | none linked (Instagram buildable.co only) | — | U |
| 14 | C.R.E.A.M | not found | — | — | U |
| 15 | CallBack | https://callbackcrm.com | facebook.com/cllbkinc (site link) but typeahead could not resolve its ID | — | P (Page known, ID not found) |
| 16 | Captivation Hub | https://captivationhub.com | "Captivation Hub" (alias thecaptivationhub, IG captivationhub, Software Company); not linked from site | 110667005454738 | P |
| 17 | Centerfy AI | https://centerfy.ai | facebook.com/centerfyai ("Centerfy AI", 564 likes) | 432179546655598 | V |
| 18 | Centralize | not found | weak match "Centralize ai" (4 likes) checked anyway | 920359064496119 | U |
| 19 | Clean Biz Network LLC | https://www.cleanbiznetwork.app | "The Clean Biz Network" (alias CleanBizNetwork, IG cleanbiznetwork, 4,205 likes); not linked from homepage | 231848210547948 | P |
| 20 | Clixlo | clixlo.com is now a WordPress blog; product appears closed (DB slice 1) | none | — | U |
| 21 | Content Creator Machine | https://contentcreatormachine.com (Paul Xavier International / ContentCreator.com) | none linked; parent brand Pages "Content Creator.com" (alias ContentCreatorCommunity, 109,875 likes) and "Paul Xavier" (IG mrpaulxavier) checked | 103977514809228 / 1556481434584901 | P (parent brand) |
| 22 | Convertwave Ai | https://convertwave.ai | none linked; typeahead found no matching Page | — | U |
| 23 | Course Creator 360 | https://coursecreator360.com | facebook.com/coursecreatorproFB ("Course Creator 360", 7,270 likes) | 2009415382676809 | V |
| 24 | COURSEiQ | https://courseiq.app | "Courseiq.app" (Software Company, IG lukebsherrell); not linked from site | 750499974804430 | P |
| 25 | Creator Flow 360 | https://creatorflow360.com (support@cashflowschool.com) | none linked; parent "CashFlow School" (alias cashflowmemberships, 24,625 likes) checked | 101191222853696 | P (parent brand) |
| 26 | Credit Repair Cloud | https://www.creditrepaircloud.com | facebook.com/creditrepaircloud (28,514 likes, IG crc_heroes) | 363269303851533 | V |
| 27 | CRM Voice | not identified (crmvoice.ai is a Canadian Follow Up Boss add-on with no GHL link) | — | — | U |
| 28 | Delera | https://delera.io (CRM) + https://www.delera.it (consulting) | delera.it links facebook.com/profile.php?id=100090154381120; typeahead also shows "Delera.io" (IG delera.io, matching the site's Instagram) | 100090154381120 / 109626198707362 | V / P |
| 29 | Digital Product Creators | not identified | name-only Page "Digital Product Creators" (25 likes) checked anyway | 399255179927292 | U |
| 30 | DropCourse | https://dropcourse.com (DropCourse PTY LTD, Australia) | "DropCourse" (alias dropcourseofficial, IG dropcourse.app, 314,249 likes, matching the site's "300K+ Facebook followers") | 108904355528985 | P (strong) |
| 31 | Elite360 | https://elite360.io | facebook.com/Elite360.io (676 likes) | 112487427874706 | V |
| 32 | Embudos Magnéticos | https://embudosmagneticos.com (founder Leonel Castro) | none linked; founder Page "Leonel Castro" (alias conleonelcastro, 27,298 likes) checked | 1909248915769320 | P (founder) |
| 33 | Excelerate Digital Marketing | https://exceleratedigitalmarketing.com [P] | facebook.com/excelerate.digital per DB slice 2, but typeahead did not return it | — | U (ID not found) |
| 34 | Excess Elite | https://excesselite.com | none linked; no matching Page in typeahead | — | U |
| 35 | EZMetrics, LLC | https://ezmetrics.com [P] (Jacob Salem, Chicago) | "EZMETRICS" (alias EZMETRICS, Motivational Speaker, 1,249 likes); not linked from site | 1329919470435928 | P |
| 36 | FEA Create | https://feacreate.com (Female Entrepreneur Association) | none linked; parent "Female Entrepreneur Association" (790,607 likes) checked | 104112256329970 | P (parent brand) |
| 37 | FG Funnels® | https://fgfunnels.com (Funnel Gorgeous, LLC; Julie Chenell & Cathy Olson) | none linked; parent "Funnel Gorgeous" (alias funnelgorgeous, 16,297 likes) and "Julie Chenell" checked | 308107366428974 / 116911244696438 | P (parent brand; its ads link fgfunnels.com) |
| 38 | Firm Foundation | not identified | — | — | U |
| 39 | Flipping Pro | https://flippingpro.com | none linked; no matching Page | — | U |
| 40 | FreedomKit | not identified (freedomkit.ai is an AI-coaching site with no GHL link confirmed) | — | — | U |
| 41 | funil.ai | https://funil.ai (Brazil) | none linked; no matching Page | — | U |
| 42 | Funnel Freedom | https://funnelfreedom.com | "Funnel Freedom" (alias funnelfreedomio, Software Company, 81 likes); not linked | 253927907801337 | P |
| 43 | FunnelCures | https://funnelcures.com | facebook.com/FunnelCures ("Tammy Lane - FunnelCures") | 104956275311683 | V |
| 44 | Funnels | https://funnels.com [P] (Shaqir Hussyin; SimpleBuilder white-label) | "Shaqir Hussyin - CEO of Funnels.com" (alias ceooffunnelsdotcom) and "Shaqir Hussyin" (alias ShaqirHussyinFanPage, linked from crm.funnels.com) | 472754825929264 / 103099373115484 | P (company match) / V (Page link) |
| 45 | Funnels.so | https://funnels.so | none linked; no matching Page | — | U |
| 46 | Funnelspot GmbH | https://funnelspot.io (Köln) | "Funnelspot GmbH" (IG funnelspot.io, 28 likes); exact legal name | 499422219915041 | P (strong) |
| 47 | GenieAI by Entrepreneurs Circle | https://entrepreneurscircle.org/genieai/ (UK) | facebook.com/TheEntCircle ("Entrepreneurs Circle", 93,698 likes) | 122699724444964 | V |
| 48 | Go Plus | not identified | — | — | U |
| 49 | Greatway Financial Inc | https://www.greatwayfinancial.com (Canadian MGA) | facebook.com/greatwayfinancial (10,673 likes) | 223814001146720 | V |
| 50 | GrowthHub365 | https://growthhub365.com (Alicia & Lorette Lyttle) | site links founder Page facebook.com/aliciarosettalyttle; main founder Page "Alicia Lyttle" (alias alicialyttlejamaica, 156,991 likes) also checked | 102227739390422 / 1597598167175356 | V / P |
| 51 | Growthworks CRM | not identified | — | — | U |
| 52 | GSD | not identified | — | — | U |
| 53 | Guaranteed CRM | https://guaranteedcrm.io (Setterlun University members only) | "Guaranteed CRM" (alias guaranteedcrm, 3 likes) and founder "Jake Setterlun" (alias optimizedjake) | 110207871774302 / 527209307136504 | P |
| 54 | Haikii Dash | https://haikii.com [P] | footer links are generic; no matching Page | — | U |
| 55 | Hexona Systems | https://www.hexonasystems.com (Toronto; Hamza Baig) | site links only Instagram hamza_automates; Page "Hamza Automates" has alias **hexonathecrm** and IG hamza_automates | 132733813404865 | P (strong) |

## Step 2: per-company ad records (US, active ads, all categories)
How to read: "shown" = Meta's own "~N results" count on the Page view (Meta counts each ad; cards that say "N ads use this creative and text" are grouped duplicates, counted here as "grouped"). Start dates come from each ad's `start_date` in the Ad Library data. "Last 30 days" = started 2026-11-10 or later; "last 90 days" = 2026-09-11 or later. Where Meta showed more ads than loaded (pagination was rate-limited), the dated figures describe the newest loaded ads only and say so. Format: Meta's `display_format` (DCO = "This ad has multiple versions", i.e. dynamic creative with several images/videos/texts; the media inside is counted separately). Landing pages were opened with Playwright on 2026-12-11.

### 26. Credit Repair Cloud — ADVERTISING [V]
- Page: Credit Repair Cloud, https://www.facebook.com/creditrepaircloud/ (Page ID 363269303851533). Checked 2026-12-10 (~30 results) and 2026-12-11 (~30 results, all 30 loaded). — [Ad Library](https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&media_type=all&search_type=page&view_all_page_id=363269303851533)
- Count: ~30 active ads; 9 cards grouped ("2 ads use this creative and text"). 16 distinct text/headline variations.
- Dates: every one of the 30 started on **2026-12-09** (oldest = newest = Dec 9, 2026). So 30/30 started in the last 30 days. Reading: the whole active set was (re)launched on one day; nothing older is running.
- Formats: 26 DCO (multiple versions), 2 single image, 2 carousel; 12 ads contain video, 18 image-only. Platforms: Facebook, Instagram, Audience Network, Threads on all 30.
- Hooks (verbatim): "This wall represents nearly 100 people who built million-dollar businesses helping people repair their credit." / "🫵Why aren't you one of the 69 people with a million-dollar+ businesses using Credit Repair Cloud?" / "Credit repair isn't passive income. It's a real business, with real work to do." / headline "What if your job disappeared?" / "Why People Are Paying Attention to This Home Business in 2026".
- Offers: (1) free 60-minute "Webclass" hosted by founder Daniel Rosen ("Next Class Is Starting TODAY", countdown timer); (2) free 5-day "Start Repairing Credit Challenge" ("There's no fee… Commit to the homework for 5 days"; "No Registration Fees"). Link description on many ads: "Rated 4.8 by 2,300+ reviews on Trustpilot."
- Audience in the copy: people wanting a home-based business or a Plan B, with no experience ("Not with experience. Not with a finance background."; "school pickup and soccer practice"). This is a make-money / start-a-business audience, not existing businesses.
- Landing pages: https://w.creditrepaircloud.com/free-training → webinar registration ("FREE TRAINING: Start Your Own Profitable Credit Repair Business", email form, countdown) — 20 ads; https://startrepairingcredit.com/live-a → challenge registration ("LIVE! Credit Repair Cloud's FREE 5-Day 'Start Repairing Credit' Challenge! Starts Mon-Fri 12 PM PST", email form, video) — 10 ads.
- CTAs: Learn more 18, Sign up 7, See details 5.
- Funnel (inferred): ad → free webclass or 5-day challenge → (software free trial / paid plan pitched on the class). Business-opportunity framing sells the SaaS indirectly.
- Organic: not assessed (Page is login-walled).

### 6. Agent CRM — ADVERTISING [V]
- Page: "Agent CRM: AI-Powered Sales+Marketing Software", https://www.facebook.com/AgentCRMApp/ (ID 107079402127009). Checked 2026-12-11. — [Ad Library](https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&media_type=all&search_type=page&view_all_page_id=107079402127009)
- Count: **~87 active ads** (Meta's count). Only the newest 30 loaded (pagination rate-limited), 7 of them grouped duplicates; 22 distinct text variations among those 30.
- Dates (30 loaded): started 2026-12-07 to 2026-12-08. Oldest active start date for the full 87: unknown (not loaded).
- Formats (30 loaded): 18 single image, 9 carousel, 3 video. Platforms: Facebook + Instagram, most also WhatsApp/Threads.
- Hooks (verbatim): "Your HighLevel bill isn't just $97. 👀 Add the $297 HIPAA add-on and you're at $394/mo, plus usage fees. Agent CRM Basic is $97/mo with HIPAA included" / "Thinking about starting your own HighLevel account so you can give your agents the tech? 🛑 Read this first." / "Hi, I am Alex. I built Agent CRM for one kind of person. The insurance agent. Not realtors. Not gyms. Not everybody. Just you." / "A lead fills out your form at 9:47 pm. You are at dinner with your family." / "You wrote the auto policy. Who is writing their home?"
- Offers: 14-day free trial, "$97/month after your trial", HIPAA included, "$50.00 in phone credits included", "Branning Bundle" pre-built campaign kits per insurance line, open office hours "multiple times a day, plus 24/7 phone support", free consultation call; many ads are customer-testimonial images.
- Audience: insurance agents and agency owners/IMOs (copy names auto, home, HIPAA; "Over 10,000 insurance agents already do" — company claim).
- Landing pages: https://highlevel.agent-crm.com/ ("Agent CRM vs HighLevel: Same Platform, $297 Less" comparison page, trial + book-a-call); https://www.agent-crm.com/ (trial order form); https://success.agent-crm.com/testimonials (testimonial page with trial CTA); https://consult.agent-crm.com/30 and /agency (calendar booking).
- CTAs: Learn more 14, Sign up 10, none 5, See details 1.
- Funnel: ad → comparison/testimonial page → free trial (no card) or booked consultation. Notable: openly positions against buying HighLevel direct, i.e. a white-label reseller competing on price/HIPAA bundling and done-for-you setup.

### 43. FunnelCures — ADVERTISING [V]
- Page: "Tammy Lane - FunnelCures", https://www.facebook.com/FunnelCures (ID 104956275311683). Checked 2026-12-11 (~12 results, all 12 loaded). — [Ad Library](https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&media_type=all&search_type=page&view_all_page_id=104956275311683)
- Count: ~12 active ads, only 2 distinct creatives (8 copies of one image ad, 4 of one video ad); no grouped cards.
- Dates: oldest 2026-08-03; newest 2026-11-13; 1 started in the last 30 days, 11 in the last 90 days.
- Formats: 8 image, 4 video.
- Hooks (verbatim): "I've sold $35 million of online courses. And today I'm giving away everything I used to get to my first $10k month for $1 😅" (headline "My Entire Course Bundle, $1 Today"); "Kim did $7K in 24 hours. Jessica made her first-ever sale… All without a funnel or even posting on social." (headline "$7k in 24 Hours. No Launch Required.").
- Offers: $1 course bundle ("Get All Of It Today For Just $1997 $1"); an ad-template training ("tiny budgets of as little as $3 a day").
- Audience: course creators/coaches wanting sales.
- Landing pages: https://thetammylane.com/the-10k-per-month-course ($1 tripwire order page, GHL-hosted: 795 HighLevel asset references); https://thetammylane.com/more-buyers (sales page).
- CTA: See details (12/12).
- Funnel: $1 tripwire / low-ticket → coaching and (by inference) the FunnelCures platform. The ads sell the founder's training, not the SaaS by name.

### 37. FG Funnels® — ADVERTISING via parent Page "Funnel Gorgeous" [P]
- Page: Funnel Gorgeous (alias funnelgorgeous, ID 308107366428974). fgfunnels.com links no Page, but 9 of these ads link to https://www.fgfunnels.com/webinar-registration. Checked 2026-12-11 (~25 results, all loaded). — [Ad Library](https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&media_type=all&search_type=page&view_all_page_id=308107366428974)
- Count: ~25 active ads; 4 grouped cards; ~11 distinct texts.
- Dates: oldest **2025-10-26** (over a year); newest 2026-12-08; 9 started in the last 30 days; 8 started more than 180 days ago.
- Formats: 15 DCO, 10 single video; all 25 contain video.
- Hooks (verbatim): "AI will build your sales page now 🤯 BUT…. It won't host it. It won't take the payment. It won't send your emails, hold your course, or run your community." / "I spend $31,000 a month on software. Do not copy this." / "We're seeing weekly live webinars work better than on-demand right now."
- Offers: free live "Tech Masterclass" ("STOP DROWNING IN OUTDATED TECH: THE AI-PROOF TECH FOR 2026… MONDAY DECEMBER 14TH AT 12PM ET"); free sales workshop at easiestyes.com ("How To Ask For The Sale Without Feeling Cringy", Dec 15); free ebook "Million Dollar Grit" (milliondollargrit.com).
- Audience: women coaches, consultants and course creators ("who took one look at bro-marketing and thought, 'absolutely not'").
- Landing pages: fgfunnels.com/webinar-registration (live webinar registration, GHL-hosted); easiestyes.com/webinar-registration (live workshop registration); milliondollargrit.com (free ebook lead magnet; the ebook ads are the >180-day-old ones by URL pattern).
- CTA: Learn more (25/25).
- Funnel: lead magnet / live weekly webinar → FG Funnels platform offer.

### 44. Funnels (FUNNELS.com, Shaqir Hussyin) — ADVERTISING [P for company match]
- Page: "Shaqir Hussyin - CEO of Funnels.com" (alias ceooffunnelsdotcom, ID 472754825929264). Checked 2026-12-11: ~42 results, 30 loaded. The fan Page linked from crm.funnels.com (ShaqirHussyinFanPage, ID 103099373115484) is queued separately (see below). — [Ad Library](https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&media_type=all&search_type=page&view_all_page_id=472754825929264)
- Dates (30 loaded): 2026-12-07 to 2026-12-10, all in the last 30 days.
- Formats (30 loaded): 13 video, 11 image, 5 carousel, 1 DCO.
- Hooks (verbatim): "30 booked calls in 30 days, or you don't pay. Built for established coaches, consultants and service providers doing $250K+ a year." / "Stop buying leads. Start booking calls." / "🚨 CHICAGO ENTREPRENEURS & BUSINESS OWNERS What if one live event could give you the clarity…"
- Offers: done-for-you "funnel, the ads and the setter team" with a pay-on-performance guarantee (30 or 100 booked calls in 30 days); a one-day Chicago event "THE BIG 3" on Dec 19, 2026 ("$997 $97 TODAY", "35 Gold seats at $97, then $297", "Refunded by 5pm if it isn't worth 10x").
- Audience: coaches/consultants/service providers ($250K+/yr per one ad; "$5k to $20K+ a month" per landing page); Chicago-area business owners for the event (geo-targeted copy).
- Landing pages: https://callsbooked.com/ ("30 Booked Calls In 30 Days, Guaranteed On Your Calendar · FUNNELS.com", application/booking); https://wealthyfunnels.com/; https://wealthacademy.net/chicago (event ticket page, $97, GHL-hosted) and /checkout-gold.
- CTAs: See details 26, Buy tickets 3, Learn more 1.
- Funnel: DFY agency offer (booked-call guarantee) + live-event ticket funnel. The GHL white-label (SimpleBuilder) is not advertised in the loaded ads.

