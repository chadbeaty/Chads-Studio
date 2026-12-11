# Meta (Facebook/Instagram) paid ads of GoHighLevel 2026 Diamond SaaSPRENEUR winners, half 1 (2CLICKS.COM LLC to Hexona Systems)

STATUS: IN PROGRESS (incremental save). Checks run 2026-12-10 and 2026-12-11 (UTC).

## Access log (how the Ad Library behaved)
- 2026-12-10: the public Ad Library (https://www.facebook.com/ads/library/) loaded in headless Chromium (Playwright) without login. The HTTP status was 403 but the page rendered and returned results (e.g. a keyword search showed "~84 results"; Credit Repair Cloud's Page view showed "~30 results").
- 2026-12-11: results became intermittent. The same Page URL returned "No ads match your search criteria" on one load and "~30 results" on the next (Credit Repair Cloud, Agent CRM). The half-2 team logged the cause as the results query returning `"Rate limit exceeded"` (code 1675004). A "No ads match" screen is therefore NOT treated as a real zero unless the load had no rate-limit error and Meta's own data said `count: 0`. Scraper: up to 5 fresh loads per Page with 25-40 s back-off after a rate-limit error.
- facebook.com Page profiles (e.g. facebook.com/centerfyai) redirect to a login wall, so Page IDs were found through the Ad Library's own advertiser typeahead (which returns page_id, name, alias, Instagram handle) and matched to the Page URL linked from the company's website.

## Step 1: company identity and Facebook Page (website identification reused from the slice-1/slice-2 company database, re-checked where noted)
