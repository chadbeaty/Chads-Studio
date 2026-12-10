# Meta Ad Library method

1. Find the Facebook Page from the company's own website (footer/social links). Note the Page name and URL.
2. Open the Ad Library for that Page, US, all ads, active only:
   `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&media_type=all&search_type=page&view_all_page_id=<PAGE_ID>`
   No Page ID? Search the Page name (country US, category All ads) and choose the advertiser whose Page links back to the same website.
3. The library is a JavaScript app. With Playwright: load, wait for results, scroll to the end, then read the
   "~N results" count and each card's "Started running on <date>". Note when Meta groups copies
   ("N ads use this creative and text").
4. Record (date-stamped): active ad count; oldest active start date; how many started in the last 30 and 90 days
   (creative cadence); video / image / carousel counts; distinct creative variations; 2–3 hooks quoted verbatim;
   offers (trial, price, webinar, challenge, lead magnet, done-for-you); stated audience; landing page URL and
   type (VSL, webinar, trial signup, booking, quiz); CTA button; inferred funnel.
5. Organic posting gets one line ("posts organically weekly") and is never counted as ads.
6. Blocked, login wall or no matching Page: write exactly that and mark unknown. Third-party ad spy sites are
   secondary sources only and must be labelled.
7. Never say an ad is profitable or "winning". Longevity, variations and repeated offers are signals.

Repeat checks a few weeks apart to measure creative cadence properly; one snapshot only shows start dates.
