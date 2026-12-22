# Data format

There is no server database. The browser keeps one IndexedDB database, `taxreturniq` (version 1).

| Store | Key | Value |
| --- | --- | --- |
| `meta` | `header` | PBKDF2 salts and iteration count, and the data key encrypted twice (passphrase, recovery key) |
| `sealed` | `return` | AES-GCM of the JSON below |
| `sealed` | `file:<id>` | AES-GCM of one original PDF or photo |

```ts
{ v: 1,
  answers: Record<string, string>,   // keys are listed in src/questions/groups.ts
  docs: TaxDoc[],                    // src/docs/types.ts
  marks: Record<string, true>,       // guide entries ticked off
  finalizedAt?: string, backedUp?: string }
```

Each record's name is bound into its encryption, so records can't be swapped. A backup file is `{ format: "taxreturniq-backup/1", header, sealed }`: the same encrypted data, nothing readable.

Tax rules are code-reviewed files (`src/tax/rules/<year>.ts`), not data a user can edit. The shape is `RulePack` in `src/tax/rules/types.ts`.
