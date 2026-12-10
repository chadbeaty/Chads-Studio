# Local market method

## Counts (free, no key)
- BLS QCEW annual by metro: `https://data.bls.gov/cew/data/api/<YEAR>/a/area/C<first 4 digits of CBSA>.csv`
  (Omaha–Council Bluffs CBSA 36540 → `C3654`). Filter `own_code=5` (private) and the NAICS `industry_code`;
  `annual_avg_estabs` = employer establishments. Useful codes: 23816 roofing, 23822 plumbing/HVAC, 56173
  landscaping, 56172 janitorial, 236118 remodelers, 236115 new single-family builders, 621210 dentists,
  621310 chiropractors, 713940 fitness centers, 812199 other personal care (med spa proxy), 524210 insurance
  agencies, 531210 real estate agents, 522310 mortgage brokers, 541110 lawyers, 8111 auto repair, 441110 new car dealers.
- Census Nonemployer Statistics for solo operators. Census CBP API needs a key (skip unless one exists).
- Licensing lists: state real estate commission, insurance producers (state DOI), NMLS loan originators, notaries
  (Secretary of State), contractor registrations (state labor department).
- Ability to pay: wages per establishment from QCEW or national revenue benchmarks. Count alone isn't opportunity.

## Competition
- Local agencies per industry (search "<city> <industry> marketing", Clutch, UpCity, Maps). Separate firms with a
  real local presence (address, staff, local clients) from national firms with an SEO city page.
- Vertical software that already dominates the industry and whether it bundles AI receptionist / missed-call /
  reviews (with price): it caps what an outside service can charge.

## Demand evidence (small, honest, cited)
- Sample ~10 local businesses per top industry: online booking, chat/text widget, mobile, after-hours handling,
  Google rating and review count.
- Reviews/BBB/Reddit mentioning missed calls, no callbacks, slow quotes. Quote and link each one.
- Job posts for receptionists/CSRs at these businesses. Seasonality (e.g. NOAA storm data for roofing).
- Associations and communities with membership numbers and sponsor/vendor programs.
