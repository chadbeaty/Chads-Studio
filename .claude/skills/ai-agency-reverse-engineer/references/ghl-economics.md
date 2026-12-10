# GHL economics checklist (re-verify prices every run: they change)

- Agency plan: Starter $97 (3 sub-accounts), Unlimited $297 (unlimited sub-accounts, basic API), Agency Pro $497
  (SaaS mode, rebilling with markup). Source: gohighlevel.com/pricing.
- Usage: LC Phone calls and numbers, SMS per segment + carrier fees, A2P 10DLC brand/campaign fees, email.
- AI Employee per sub-account (Voice AI, Conversation AI, Reviews AI): flat add-on or usage, check help.gohighlevel.com.
- White-label mobile app (extra monthly fee). HIPAA add-on if healthcare.
- No API to create workflows or send review requests: deliver products as **snapshots** switched on by tags.
- Webhooks are signed; plan for key rotation and retries (idempotent handlers).

## Per-client cost model (fill in)
calls/month × missed % × Voice AI minutes × $/min + SMS segments × ($/segment + carrier) + numbers + A2P +
LLM tokens + support hours × your hourly cost. Compare with the proposed monthly price to get gross margin.

## Compliance by vertical
TCPA + A2P 10DLC for SMS (consent!), call-recording consent rules by state, HIPAA (dental, med spa, chiro),
CROA (credit repair), insurance and mortgage advertising rules, RESPA (real estate).
