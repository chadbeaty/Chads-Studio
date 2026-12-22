# Security

## What protects the data
- **Nothing is sent.** No API, database or analytics receives return data. The content security policy limits the page and its workers to this site. A browser test fails if any request goes elsewhere.
- **Encrypted on the device.** A random 256-bit AES-GCM key encrypts each record. That key is encrypted with one derived from the passphrase (PBKDF2, SHA-256, 600,000 rounds) and again with one from a 125-bit recovery key. The unlocked key can't be exported and stays in memory.
- **Locks** after 15 idle minutes, on reload and on demand.
- **Social Security numbers** are optional, masked on screen, left out of the data export except the last four digits, and never put in file names.
- **No logs.** The app writes nothing about a return to the console or the server.
- Scripts need a per-request code (nonce). Framing is refused. Referrers are off.
- Admins: there is no admin access to anyone's papers, because there is nothing on the server.
- Tests use invented people and 900-series numbers. Never add a real paper to this repository. It is public.

## What it does not protect against
A compromised device or browser, malicious browser extensions, a guessed passphrase, someone watching the screen, or unencrypted downloads (PDFs and the data file). A compromised deployment could serve altered code, so access to the GitHub and Vercel accounts matters. Turn on two-step sign-in for both.

No outside security review has been done. The controls above are technical measures, not proof of compliance with any law.

## Legal items that need a professional's review before a public or paid launch
- IRC §7216 and §6713: limits on using or sharing tax return information, including with an AI provider
- FTC Safeguards Rule: whether it applies, and the written security plan it requires (IRS Publication 5708)
- IRS rules for paid preparers (PTIN) and for e-file providers, and whether this product stays on the "software" side
- State privacy laws and breach notification, more so if data is ever stored on a server
- Terms of use, disclaimers and advertising claims about refunds
- Use of the TaxSlayer name

## Report a problem
Tell the repository owner privately. Don't open a public issue with tax details in it.
