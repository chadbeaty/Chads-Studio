# Meta (Facebook/Instagram) paid ads of GoHighLevel 2026 Diamond SaaSPRENEUR winners, half 2 (HL Accelerator to Zolutium)

STATUS: IN PROGRESS (incremental save). Checks run 2026-12-10 and 2026-12-11 (UTC).

## Access log (how the Ad Library behaved)
- 2026-12-10: Meta Ad Library loaded in headless Chromium (Playwright), but the results call (GraphQL `AdLibrarySearchPaginationQuery`) mostly returned `{"errors":[{"message":"Rate limit exceeded","code":1675004}]}`, and the page then showed "No ads match your search criteria". This is a false zero, not a real "no ads" result. The server-rendered page also returned `search_results_connection: {count: 0}` while rate-limited. The `m.facebook.com` host and `web.facebook.com` host gave the same rate limit (web. also redirected to a login verify page).
- 2026-12-11: a slow harvester (one exact-phrase keyword query per ~60 s, US, active ads, all categories) gets results for some queries and a rate-limit error for others. Only queries that returned real result data are reported as counts. Rate-limited queries are marked "not reached".
