# Privacy and children's privacy law: notes for legal review

**Needs a lawyer before public launch.** These are engineering notes, not legal advice.

## Design choices that keep risk low

- The service is directed to parents, not children. Children don't use it, sign in or enter anything.
- Data about a child: first name or nickname, birthday, optional interests, activity history. No photos, video, audio, location, school, health information, contact details or free text.
- Without an account, everything stays on the device; nothing is sent to us.
- With an account: a parent-only email/password account; a copy of the family's data in Supabase (US region), walled off per family by Row Level Security; invites are hashed and single-use.
- No advertising, ad SDKs, third-party analytics, or data sales. Beta metrics stay on the device.
- Parents can download a copy and erase everything; account deletion removes the family's cloud copy when they're the last parent.
- Guardian confirmation is shown at onboarding and sign-up.

## Questions for counsel

1. COPPA: since children's personal information (name + birthday) is provided by parents about their own children in a parent-directed service, confirm whether COPPA's verifiable parental consent obligations apply, and what notice is required either way. Note the FTC's 2025 COPPA Rule amendments.
2. State laws: California (CCPA/CPRA, Age-Appropriate Design Code status), Connecticut, Colorado, Virginia, Utah and Texas privacy laws, and any state children's-data laws in force at launch.
3. Health-data laws: Washington's My Health My Data Act and similar. Thrive avoids health data, but confirm activity history and developmental-stage info aren't "consumer health data".
4. Required documents: privacy policy, terms of use, beta consent form, data processing terms with Supabase and Vercel.
5. Disclaimers: "not medical advice, not a screening or diagnostic tool" placement and wording.
6. Citations: confirm quoting CDC milestone text (public domain US government work) and naming cited institutions with a non-endorsement note is fine.
