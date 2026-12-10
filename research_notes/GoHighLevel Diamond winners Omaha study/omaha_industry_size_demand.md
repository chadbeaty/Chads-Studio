# Omaha–Council Bluffs market size and demand signals by industry (for a revenue-recovery / AI follow-up service)

Researched 2026-12-10. Geography: Omaha–Council Bluffs MSA, CBSA 36540 (Douglas, Sarpy, Cass, Saunders, Washington NE; Pottawattamie, Harrison, Mills IA). All counts are labelled with their year. "Estabs" = establishments (locations with at least one employee, from BLS QCEW). "Nonemployers" = businesses with no paid employees (solo operators, from Census NES), which matter for agents, cleaners, landscapers and contractors.

Data notes for the report writer:
- BLS QCEW, MSA level: the latest published quarter is **2025 Q2** (2025 Q3/Q4 files exist but are zero-filled; 2025 annual averages are not yet published; 2026 Q1 is empty). At 6-digit NAICS the MSA file suppresses employment and wages (disclosure code "N"), so employment/payroll per firm come from **Douglas County (FIPS 31055) 2024 annual**, which is disclosed and holds ~60-75% of each industry's MSA establishments.
- Sources: QCEW MSA 2024 annual https://data.bls.gov/cew/data/api/2024/a/area/C3654.csv ; QCEW MSA 2025 Q2 https://data.bls.gov/cew/data/api/2025/2/area/C3654.csv ; QCEW Douglas County 2024 annual https://data.bls.gov/cew/data/api/2024/a/area/31055.csv ; Census Nonemployer Statistics 2023, MSA file https://www2.census.gov/programs-surveys/nonemployer-statistics/datasets/2023/historical-datasets/nonemp23msa.zip (MSA file only goes to 5-digit NAICS; the Census API now needs a key, so the bulk file was used).
- Figures below were computed by me from those raw files (private ownership, own_code 5).

## 1. How many potential customers exist in the metro (establishment counts, nonemployers, licensing)

### Takeaway
The biggest employer-firm pools in the metro are real estate brokerages (666), insurance agencies (635), landscaping (485), lawyers (443), remodelers (415), plumbing/HVAC (397), dentists (374) and childcare (379); adding solo operators multiplies the agent and service-trade pools several times over (e.g., 1,909 nonemployer real estate agents, 1,944 solo cleaners, 1,187 solo insurance agents). Several target niches (med spas, credit repair, wholesalers, notaries, tutors) have no clean NAICS code and only proxies exist.

### Cited Findings

**Master table: QCEW establishments (MSA), Census nonemployers (MSA), Douglas County firm size and pay**

| Industry (NAICS) | MSA estabs 2024 annual | MSA estabs 2025 Q2 | MSA nonemployers 2023 (NAICS level) | Douglas Co. 2024: estabs / avg employees per estab / avg annual pay / payroll per estab |
|---|---|---|---|---|
| Roofing contractors (23816) | 164 | 183 | n/a at 6-digit (2381 foundation/structure/exterior = 1,119) | 113 / 7.3 / $74,331 / $541,583 |
| Plumbing & HVAC (23822) | 394 | 397 | 314 (23822; avg receipts $70,876) | 204 / 17.8 / $79,219 / $1,410,376 |
| Landscaping (56173) | 476 | 485 | 1,130 (avg receipts $37,411) | 270 / 8.1 / $48,432 / $390,221 |
| Janitorial / cleaning (56172) | 288 | 289 | 1,944 (avg receipts $22,988) | 194 / 15.6 / $30,442 / $476,017 |
| Residential remodelers (236118) | 416 | 415 | 1,526 (all 2361 residential building; avg receipts $112,691) | 257 / 3.8 / $54,610 / $205,761 |
| New single-family builders (236115) | 202 | 198 | (in 2361 above) | 97 / 4.0 / $74,049 / $296,322 |
| Fitness & rec sports centers (713940) | 160 | 164 | 390 (7139 other amusement & rec) | 118 / 14.6 / $16,863 / $245,413 |
| Dentists (621210) | 367 | 374 | 118 (avg receipts $77,195) | 266 / 7.6 / $66,661 / $503,531 |
| Misc. health practitioners (621399; proxy for med spas/aesthetics with a medical director, also includes other practitioners) | 85 | 110 | 591 (avg receipts $47,350) | 61 / 3.2 / $51,206 / $165,020 |
| Other personal care incl. day spas (812199; second med-spa proxy) | 112 | 118 | n/a | 90 / 6.7 / $34,028 / $228,678 |
| Chiropractors (621310) | 195 | 195 | 70 (avg receipts $58,643) | 138 / 2.7 / $38,336 / $103,711 |
| Real estate agents & brokers (531210) | 658 | 666 | 1,909 (avg receipts $64,430) | 495 / 2.2 / $62,915 / $141,452 |
| Insurance agencies & brokerages (524210) | 621 | 635 | 1,187 (avg receipts $87,363) | 434 / 7.5 / $94,848 / $716,000 |
| Mortgage & nondepository loan brokers (522310) | 38 | 36 | 45 (5223; avg receipts $153,822) | 28 / 2.5 / $84,938 / $210,322 |
| Offices of lawyers (541110) | 436 | 443 | 529 (5411 legal services; avg receipts $66,701) | 336 / 8.5 / $116,876 / $993,384 |
| Automotive repair & maintenance (8111) | 532 | 538 | 718 (avg receipts $67,843) | 308 / 7.4 / $57,620 / $428,936 |
| General auto repair (811111) | 235 | 236 | 398 | 118 / 4.9 / $63,368 / $310,262 |
| Auto body/paint (811121) | 123 (2024) | n/a pulled | — | 78 / 9.9 / $75,719 / $747,968 |
| New car dealers (441110) | 58 | 60 | 280 (4411 all auto dealers) | 30 / 66.6 / $78,047 / $5.2M |
| Used car dealers (441120) | 92 | 93 | (in 4411) | 64 / 6.7 / $54,600 / $363,001 |
| Child day care (624410) | 383 | 379 | 1,932 (home daycares; avg receipts $25,041) | 268 / 14.5 / $27,299 / $395,917 |
| Exam prep & tutoring (611691) | 18 | 17 | n/a at 6-digit (6116 other schools) | 16 / 8.8 / $16,302 / $143,403 |
| Hair/nail/skin salons (812112) — context only | 339 | 339 | 1,950 | 250 / 4.5 / $36,571 / $165,421 |

Sources for the table: [QCEW MSA 2024](https://data.bls.gov/cew/data/api/2024/a/area/C3654.csv); [QCEW MSA 2025 Q2](https://data.bls.gov/cew/data/api/2025/2/area/C3654.csv); [QCEW Douglas County 2024](https://data.bls.gov/cew/data/api/2024/a/area/31055.csv); [Census NES 2023 MSA file](https://www2.census.gov/programs-surveys/nonemployer-statistics/datasets/2023/historical-datasets/nonemp23msa.zip).

Disclosed aggregate rows at MSA level (2025 Q2), useful for cross-checks — [QCEW MSA 2025 Q2](https://data.bls.gov/cew/data/api/2025/2/area/C3654.csv):
- Specialty trade contractors (238): 2,369 estabs, 25,849 employees (June 2025), avg weekly wage $1,356.
- Building equipment contractors (2382, plumbing/HVAC/electrical): 755 estabs, 13,147 employees, avg weekly wage $1,492. (2024 annual: 740 estabs, 12,285 employees, avg pay $77,333.)
- Construction of buildings (236): 847 estabs, 6,046 employees.
- Services to buildings (5617, cleaning + landscaping + pest etc.): 907 estabs, 9,031 employees, avg weekly wage $825.
- Legal services (5411): 487 estabs, 3,564 employees, avg weekly wage $1,912.
- Offices of other health practitioners (6213): 922 estabs (up from 815 in 2024), 4,697 employees.
- Year-over-year: roofing estabs rose from 164 (2024 avg) to 183 (2025 Q2); misc. health practitioners (621399) rose from 85 to 110 — both fast-growing pools. ([QCEW 2024](https://data.bls.gov/cew/data/api/2024/a/area/C3654.csv) vs [QCEW 2025 Q2](https://data.bls.gov/cew/data/api/2025/2/area/C3654.csv))
- Whole-metro nonemployer total, 2023: 72,698 nonemployer businesses with $4.05B receipts — [Census NES 2023](https://www2.census.gov/programs-surveys/nonemployer-statistics/datasets/2023/historical-datasets/nonemp23msa.zip).

**Licensing / association counts (statewide unless noted)**
- Nebraska Real Estate Commission: 2,028 active brokers + 5,675 active salespersons = 7,703 licensees (survey submitted Sept 27, 2023) — [Nebraska Legislature Occupational Board Reform survey](https://www.nebraskalegislature.gov/reports/committeesurvey_view.php?id=113&print=1). Earlier: 6,838 licensees in March 2016 — [2016 Boards and Commissions](https://nebraskalegislature.gov/reports/bcsurvey_view.php?id=155&print=true).
- Omaha Area Board of REALTORS: "3,000 licensed real estate practitioner members" per an undated business-directory listing (may be stale) — [CauseIQ / directory result](https://causeiq.com/directory/real-estate-associations-list/omaha-council-bluffs-ne-ia-metro). An older association newsletter showed ~443 new REALTOR members year-to-date in one year (label unclear) — [Omaha Realtors Review, issuu](https://issuu.com/omaharealtors/docs/january2020).
- Nebraska Department of Insurance: 152,026 regulated professionals under "Insurance Agents and Insurance Related Individual Licenses" (survey submitted Oct 2, 2024; includes non-residents, who are the large majority in most states) — [Nebraska Legislature committee survey](https://www.nebraskalegislature.gov/reports/committeesurvey_view.php?id=144&print=1). No resident-only or Omaha count found.
- Nebraska Dept. of Banking & Finance: 4,436 licensed mortgage loan originators and 529 licensed mortgage bankers as of 6/30/2025 (trend: 5,471 in 2021, 6,272 in 2022, 4,280 in 2023, 3,954 in 2024, 4,436 in 2025). These are state licenses, including out-of-state remote MLOs; bank/credit-union MLOs are federally registered and not counted — [NDBF Annual Report FY2024-25](https://ndbf.nebraska.gov/sites/default/files/doc/Annual%20Report%20FY%202024-25%20FINAL.pdf).
- Nebraska notaries: 27,974 notaries with current appointments (Secretary of State survey response reported in a 2023 legislative report); no metro split and no count of loan-signing agents — [Nebraska Legislature 2023 report](https://www.nebraskalegislature.gov/FloorDocs/108/PDF/Agencies/Legislative_Council/707_20240102-072710.pdf).
- Nebraska dentists: 1,028 practicing statewide in 2012 (old, UNMC) — [UNMC Center for Health Policy](https://app1.unmc.edu/publicaffairs/todaysite/images/siteimages/dent0806.pdf). Use QCEW 374 metro dental offices instead.
- Nebraska State Bar Association: 9,200 members in 2012, 3,200 out of state (old, statewide) — [Wikipedia](https://en.wikipedia.org/wiki/Nebraska_State_Bar_Association).
- Metro Omaha Builders Association (MOBA — the Omaha home builders' association; no organization called "HBA of Greater Omaha/HBAA" was found): 475 members in its 2024 year-end recap; says builder members build over 85% of new homes in the metro — [MOBA 2024 Year End Recap](https://moba.com/wp-content/uploads/2025/01/MOBA-2024-Year-End-Recap-FINAL.pdf).
- Nebraska DOL contractor registration: registration is required and the database is public (shows employee count and workers' comp status), but no published total count was found — [NDOL Who Needs to Register](https://dol.nebraska.gov/LaborStandards/Contractors).

### Inferences
- Realistic "addressable" pool (employer firms, 2025 Q2) for the highest-fit trades: roofing 183 + plumbing/HVAC 397 + landscaping 485 + remodelers 415 + builders 198 ≈ 1,680 home-service employer firms, plus hundreds of solo operators.
- Real estate: 666 brokerage establishments but the buyer is often the individual agent; ~3,000 Omaha REALTORS (undated) is the better count of potential seat-based buyers.
- Insurance: 635 agency locations + 1,187 solo agents in the metro; statewide license counts (152k) are inflated by non-residents and are not useful for sizing.
- Mortgage: QCEW shows only 36 mortgage-broker locations because most LOs sit inside banks/lenders (NAICS 5221/5222); the statewide 4,436 state MLO licenses is the better order-of-magnitude for individual LO buyers, but an unknown share are out-of-state.
- Med spa: no dedicated code. 621399 (110 locations, growing fast) + part of 812199 (118) suggests roughly 50-150 aesthetic businesses; a Google Maps count would be needed to firm this up.

### Gaps
- No Omaha-metro counts for: real estate investors/wholesalers (no NAICS or license; proxy only via REIA groups), credit repair firms (no NAICS; Nebraska credit services organization registrations not found), loan signing agents, coaches, tutors (611691 = 17 locations is clearly an undercount).
- Iowa side licensing counts (Iowa Real Estate Commission, Iowa Insurance Division, Iowa DOB MLOs) not retrieved.
- Nebraska resident insurance producer count and NMLS metro-level MLO counts not found.
- Omaha Bar Association, Nebraska Dental Association / Omaha District Dental Society, PHCC Nebraska, ACCA, Nebraska Nursery & Landscape Association, NAIFA-Nebraska membership numbers not found in searches.

## 2. Average deal/job value and lead value per industry; ability to pay $300–$600/month

### Takeaway
Typical tickets range from ~$500 (med spa visit) to $7,500–$9,500 (HVAC system / roof) to $8,000–$10,000+ (real estate commission on a ~$300k Omaha home), so one recovered job per month covers a $300–$600 fee in roofing, HVAC, plumbing, remodeling, real estate, mortgage, law and dental. Payroll per establishment (Douglas County 2024) suggests ability to pay is strongest for lawyers (~$1.0M payroll/firm), plumbing/HVAC (~$1.4M), insurance agencies (~$0.7M), roofing (~$0.54M) and dental (~$0.5M), and weakest for chiropractors (~$0.1M), real estate brokerages (~$0.14M per location, but agents pay individually), tutoring and solo cleaners.

### Cited Findings
- Roof replacement: Angi average $9,511 (typical $5,866–$13,209); another Angi page says $9,607 — [Angi roof replacement cost](https://angi.com/articles/how-much-does-roof-replacement-cost.htm).
- HVAC replacement: Angi "2026 data" average $7,500 (range $5,000–$22,000) — [Angi HVAC replacement cost](https://angi.com/articles/insider-s-price-guide-new-heating-and-cooling-system.htm); match.angi.com gives $5,000–$10,000, avg $7,000 — [Angi match](https://match.angi.com/cost/heating-and-cooling).
- Plumbing (Omaha-specific): Omaha's PlumbRite says its average job is worth $2,000–$3,000 (vendor case study) — [Scorpion case study](https://www.scorpion.co/home-services/insights/blog/topics/lead-management/how-scorpion-convert-helped-a-nebraska-plumbing-/).
- Med spa: AmSpa 2024 report — average med spa revenue $1,398,833/yr, 245 patient visits/month, ~$527 spent per visit — [AmSpa 2024 State of the Industry recap](https://americanmedspa.org/blog/2024-medical-spa-state-of-the-industry-executive-report-recap).
- Dental patient lifetime value: no ADA figure exists; vendor estimates range $2,700 to $15,000 and one 2026 review says every figure traced ($2,800–$45,000) was a worked example, not a measurement — [AGD blog](https://www.agd.org/blog/the-daily-grind/2018/02/12/what-is-the-lifetime-value-of-a-dental-patient); [DentistryIQ](https://www.dentistryiq.com/practice-management/industry/article/16366795/how-much-is-a-new-patient-worth-to-a-dental-practice-heres-what-the-data-say). Treat as assumption-driven.
- Omaha home prices (drives real estate commissions and mortgage loan sizes): 2025 median estimates range from ~$275K (Redfin, Nov 2025) to ~$319K (Stacker full-year 2025); mid-2026 median $330,948 (+5.2% YoY) with ~1,156 sales/month — [Stacker 2025 review](https://stacker.com/stories/nebraska/omaha/omahas-2025-housing-market-year-review); [Redfin Omaha](https://redfin.com/city/9417/NE/Omaha/housing-market); [Stacker mid-2026](https://stacker.com/stories/nebraska/omaha/omaha-mid-year-housing-market-review). Sources disagree; no Omaha Realtors annual report was found.
- Nebraska mortgage volume: $2.2 billion of new mortgages in the first three quarters of 2024 statewide — [NDBF State of the Nebraska Mortgage Industry 2024](https://ndbf.nebraska.gov/sites/default/files/doc/industries/State%20of%20the%20Nebraska%20Mortgage%20Industry%202024.pdf).
- Nonemployer average receipts, Omaha MSA 2023 (a ceiling on what solo operators can spend): real estate agents $64,430; insurance agents $87,363; plumbing/HVAC $70,876; landscaping $37,411; janitorial $22,988; home daycare $25,041; chiropractors $58,643; legal $66,701; residential builders/remodelers $112,691 — [Census NES 2023](https://www2.census.gov/programs-surveys/nonemployer-statistics/datasets/2023/historical-datasets/nonemp23msa.zip).
- Payroll per establishment, Douglas County 2024 (computed from total wages ÷ establishments): plumbing/HVAC $1.41M; lawyers $0.99M; auto body $0.75M; insurance agencies $0.72M; roofing $0.54M; dentists $0.50M; janitorial $0.48M; auto repair (all) $0.43M; childcare $0.40M; landscaping $0.39M; builders $0.30M; fitness $0.25M; day spas $0.23M; mortgage brokers $0.21M; remodelers $0.21M; misc. health practitioners $0.17M; RE brokerages $0.14M; chiropractors $0.10M — [QCEW Douglas County 2024](https://data.bls.gov/cew/data/api/2024/a/area/31055.csv).
- Front-desk labor cost benchmark (what an AI receptionist replaces/augments): an Omaha dental front-desk role is listed at $24/hour (Apex Dental Partners); Salary.com estimates $36,429–$43,646 for OneWorld's dental front-desk role — [Monster listing](https://www.monster.com/job-openings/front-office-team-member-omaha-ne--330f7a21-dcf8-44ac-b10a-17b425cc0be7); [Salary.com](https://www.salary.com/job/oneworld-community-health-centers/dental-front-desk-receptionist/j202212082123452935003).

### Inferences
- Rough "missed-call cost" ranking by single ticket: roofing (~$9.5k), HVAC replacement (~$7.5k), real estate side (~2.5-3% of ~$300k ≈ $7.5-9k gross commission — commission rate is my assumption, not sourced), remodel/builder (high, unsourced here), PI law (high, unsourced), plumbing ($2-3k), dental new patient (multi-visit, assumption-driven), med spa (~$527/visit, repeat), auto repair, fitness (low ticket, membership).
- A $300–$600/month fee is under 0.1% of payroll for a typical plumbing/HVAC, law or insurance firm and roughly 0.1% for roofing or dental; it is a much larger share for chiropractors, solo cleaners, home daycares and tutors, which should rank low on ability to pay.
- Labor comparison: a $24/hour front-desk hire is ~$4,000/month before taxes, so a $300–$600 automation fee is a fraction of one receptionist.

### Gaps
- No sourced Omaha-specific values for PI case fees, family/estate law retainers, insurance policy commissions (life/IUL), mortgage LO comp per loan, auto repair average RO, gym membership LTV or remodel project size; national figures were not retrieved for these within the budget.
- Vendor "missed-call" rates (commonly quoted ~27% of inbound calls missed in trades) appeared in search results but only from sellers of call-answering software; not verified, so not used as fact.
- No 2022 Economic Census receipts-per-firm for the MSA (Census API requires a key now).

## 3. Evidence of unmet demand in Omaha (jobs, complaints, reviews, seasonality) and local associations/communities

### Takeaway
The strongest hard evidence is (a) storm seasonality: NOAA logged 54–88 hail reports a year in the 8 metro counties in 2022–2025, with large-hail (≥1.75") clusters each spring and an extreme April 17, 2025 day, which creates lead surges that small roofers can't answer; and (b) a documented Omaha plumbing case where missed-call follow-up booked 60 jobs in about a month. Local consumer complaints found are mostly about contractors who stop communicating after taking deposits (WOWT "Better Business Bureau"/"6 On Your Side" stories), not about unanswered first calls; no r/Omaha threads or Indeed counts could be retrieved.

### Cited Findings

**Storm seasonality (NOAA Storm Events Database, computed from the detail files for Douglas, Sarpy, Cass, Saunders, Washington NE + Pottawattamie, Harrison, Mills IA)** — source: [NOAA NCEI Storm Events bulk CSVs](https://www.ncei.noaa.gov/pub/data/swdi/stormevents/csvfiles/) (files dated c20261119)

| Year | Hail reports | Reports ≥1.75" (golf ball+) | Largest hail | Hail days | Peak months | Thunderstorm-wind reports | Tornado reports |
|---|---|---|---|---|---|---|---|
| 2022 | 54 | 9 | 2.75" | 14 | June (25), April (14) | 48 | 4 |
| 2023 | 82 | 25 | 2.75" | 12 | July (41; 13 big-hail reports on Jul 28), April (18) | 62 | 4 |
| 2024 | 58 | 26 | 4.5" | 9 | June (25), April (16), May (14) | 78 | 29 |
| 2025 | 88 | 30 | 4.0" | 7 | April (79 of 88; 22 big-hail reports on Apr 17, 2025) | 67 | 5 |
| 2026 (file through Aug) | 65 | 7 | 2.0" | 13 | April (34), June (12) | 60 | 8 |

- NOAA records almost no dollar damage for hail in these counties (2024 shows $50M thunderstorm-wind damage; 2025 $7.73M wind damage), so insured hail losses must come from insurers, not NOAA — [NOAA NCEI](https://www.ncei.noaa.gov/pub/data/swdi/stormevents/csvfiles/).
- WOWT reported Nebraska's severe weather created a backlog of insurance claims (Aug 30, 2024) — [WOWT](https://www.wowt.com/2024/08/30/nebraskas-severe-weather-creates-backlog-insurance-claims/?outputType=amp); and that severe weather could mean higher out-of-pocket roof costs for Omaha homeowners (Mar 6, 2026) — [WOWT](https://www.wowt.com/2026/03/06/severe-weather-could-mean-higher-out-of-pocket-costs-omaha-homeowners-needing-roof-repairs/).
- UNO economist piece (Aug 2025): consecutive billion-dollar hail years have pushed reinsurance and homeowner premiums up in Nebraska — [UNO News](https://www.unomaha.edu/news/2025/08/when-hail-meets-high-finance-nebraskas-insurance-crisis-points-to-americas-climate-future.php); NPR (Nov 2025) on hail driving central-US home insurance costs, with an Omaha broker quoted — [NPR](https://www.npr.org/2025/11/13/nx-s1-5535565/why-home-insurance-is-unaffordable-even-in-places-without-wildfires-or-hurricanes).

**Missed-call / follow-up evidence (Omaha)**
- PlumbRite (Omaha, family-owned, third-generation master plumber Matt Simet) missed calls during busy periods and after hours; leads went cold. After adding instant missed-call follow-up (Scorpion Convert) plus marketing: 60 new booked jobs in just over a month from missed-call follow-ups, $28,000 in new jobs in the first week, 167% increase in positive reviews, ~7x ROAS. Vendor case study, undated — [Scorpion](https://www.scorpion.co/home-services/insights/blog/topics/lead-management/how-scorpion-convert-helped-a-nebraska-plumbing-/).

**Local complaints about contractor communication (WOWT consumer stories; these are post-sale ghosting cases, not first-call misses)**
- Omaha couple paid a $96,000 down payment (July 1, 2025) to a builder for a barndominium near Glenwood, IA; builder marked footings Sept 12, then stopped coming back and stopped returning calls (published Oct 6, 2025) — [WOWT](https://www.wowt.com/2025/10/07/glenwood-couple-ghosted-by-contractor/).
- "Dream homes turn into nightmares after Omaha-area contractor stops communicating" (July 16, 2025) — [WOWT](https://www.wowt.com/2025/07/16/dream-homes-turn-into-nightmares-after-omaha-area-contractor-stops-communicating/?outputType=amp).
- Omaha couple stood up by siding contractor after paying thousands (Apr 8, 2025) — [WOWT](https://www.wowt.com/2025/04/08/omaha-couple-stood-up-by-siding-contractor-after-paying-thousands/?outputType=amp).
- Omaha-area homeowners got new roofs but permits weren't pulled; three filed BBB complaints (Aug 20, 2025) — [WOWT](https://www.wowt.com/2025/08/20/omaha-area-homeowners-have-new-roofs-permits-were-not-pulled-by-contractor/).
- Sarpy County driveway contractor never started and stopped responding (May 27, 2026) — [WOWT](https://www.wowt.com/2026/05/27/sarpy-county-homeowner-gets-refund-after-contractor-fails-start-driveway-project/); $5,500 driveway downpayment, nine-month wait (June 18, 2026) — [WOWT](https://www.wowt.com/2026/06/18/costly-lessons-omaha-driveway-project-after-5500-downpayment/); pool contractor left two homeowners tens of thousands in debt (July 29, 2026) — [WOWT](https://www.wowt.com/2026/07/29/2-omaha-area-homeowners-say-pool-contractor-left-them-tens-thousands-dollars-debt/).
- BBB: individual Omaha roofing profiles carry complaints (e.g., BB Roofing complaint with business response dated 01/28/2025) — [BBB BB Roofing complaints](https://prod.bbb.org/us/ne/omaha/profile/roofing-contractors/bb-roofing-0714-300089797/complaints). No BBB "top complaint categories" list for the Nebraska/SW Iowa bureau (0714) was found (the 0714 top-10 page returned 404). A BBB top-10 page showing roofing #2 and HVAC #3 by inquiries (Jan 2026) is for the Canton/Greater WV bureau, not Omaha — [BBB 0282](https://www.bbb.org/local/0282/top-10-list) — do not use as Omaha evidence.

**Hiring signals (front desk / receptionist)**
- Dental front-desk openings found in Omaha in 2026: OneWorld Community Health Centers (May 2026, multiple clinics), Discover Orthodontics (June 2026), Apex Dental Partners ($24/hr), Heartland Dental (Horizon Dental Center, 12100 W. Center Rd.), plus Princess Dental Staffing listings — [Career.com OneWorld](https://www.career.com/job/oneworld-community-health-centers-inc/dental-front-desk-receptionist/j202505081049559268585); [Heartland Dental jobs](https://jobs.heartland.com/jobs/business-assistant/us-ne-omaha); [Princess Dental Staffing](https://www.princessdentalstaffing.com/jobs/2974068-front-desk-omaha-ne); [Monster](https://www.monster.com/job-openings/front-office-team-member-omaha-ne--330f7a21-dcf8-44ac-b10a-17b425cc0be7).

**Local associations and communities**
- Metro Omaha Builders Association (MOBA): 475 members (2024); runs a year-long sponsorship program with exposure at Parade of Homes, Street of Dreams and Outdoor Living Tour plus ads/social promotion — [MOBA 2024 recap](https://moba.com/wp-content/uploads/2025/01/MOBA-2024-Year-End-Recap-FINAL.pdf); [MOBA annual sponsor](https://moba.com/blog/become-a-2024-annual-sponsor).
- Omaha Area Board of REALTORS: ~3,000 members (undated listing), office 11830 Nicholas St., Omaha 68154 — [directory listing](https://causeiq.com/directory/real-estate-associations-list/omaha-council-bluffs-ne-ia-metro). Women's Council of Realtors has an Omaha chapter — [WCR Omaha](https://www.wcr.org/chapter-sites/nebraska/omaha).
- Greater Omaha Chamber: "nearly 3,000 member businesses" (March 17, 2026 release), "more than 12,000 professionals from more than 3,000 member businesses" (benefits page) — [Chamber release](https://www.omahachamber.org/?p=71892); [Chamber benefits](https://omahachamber.org/benefits).
- BNI: active in Nebraska under BNI Heartland; Nebraska members reported passing $3.8M in closed business in a pandemic-era period; no Omaha chapter count found — [Strictly Business](https://strictlybusinessomaha.com/?p=45054).
- Omaha Bar Association exists (listed among Nebraska local bars) — [NSBA other bar associations](https://www.nebar.com/OtherBarAssociations); no membership figure found.

### Inferences
- Roofing demand in Omaha is concentrated into a few large-hail days (7–14 hail days/year; 2025's hail was almost all in April). That is exactly when small roofers (avg 7 employees in Douglas County) miss calls and when speed-to-lead wins jobs — a strong, datable sales trigger for a missed-call/AI-receptionist offer (pitch in Feb–March before the season).
- The Omaha news pattern is contractors failing to communicate after the sale; that supports a "communication/reputation" angle (status updates, review requests) more than a pure "missed first call" angle.
- Dental front desks are actively hiring in 2026, which supports an AI receptionist/after-hours offer for the 374 dental offices.
- MOBA (475 members, sponsor program) and the Omaha Realtors (~3,000) are the clearest buy-in channels found; the Chamber (~3,000 businesses) is a general channel.

### Gaps
- Indeed blocked automated access (HTTP 403), so no counts of Omaha receptionist/CSR/office-manager postings by industry; LinkedIn not tried.
- No r/Omaha threads surfaced in searches (search engines returned no reddit.com results for the queries tried); no specific Google reviews mentioning "never called back" were retrieved, so none are cited.
- No BBB Nebraska/SW Iowa complaint-category statistics found.
- Membership numbers and vendor/sponsor programs for Nebraska Dental Association / Omaha District Dental Society, PHCC Nebraska, ACCA, Nebraska Nursery & Landscape Association, NAIFA-Nebraska, Omaha REIA groups and Facebook groups were not found within the research budget.
- Insurer-side hail claim counts for Douglas/Sarpy/Pottawattamie (e.g., Nebraska DOI catastrophe reports) not found.
