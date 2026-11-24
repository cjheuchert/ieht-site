# Inside Edge Hockey

Public Next.js site rendering published PUCK content from `site_ieht.published_documents` and `site_ieht.published_settings`. No staff login or admin system is included here. Content is edited in the PUCK Site Studio (`ieht-sitegovern`).

Required `/programs`, `/programs/[slug]`, and `/registrations` structures are maintained in code. Published `site-theme` design settings apply globally; each required page can override its colours, fonts, spacing, corners and button styles. Other pages have fully editable PUCK element trees. Program data and registration links are read from Registrations, never supplied by marketing content.

The shared contract lives in `lib/puck`, synchronized from the sibling `ieht-sitegovern` repository with `node scripts/sync-puck.mjs`. Do not independently change shared templates or schemas here. The same renderer is used for preview and public marketing content.

## Setup

Set server-only `POSTGRES_URL` (see `.env.example`). The connection must be able to assume `ieht_website`, which can read published projections but cannot read draft tables. Without a database connection, the site shows its preparation page and empty program directory.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm dev
```

Apply the PUCK migration in `ieht-sitegovern` and coordinate all four deployments before serving this build against existing content. See that repository's README for migration, site access and rollout details. Its database test validates the shared publishing contract; a local build does not verify the live player portal.

Vercel project: `ieht-site`. GitHub: https://github.com/cjheuchert/ieht-site

### Staged content release

The Vercel preview includes `lib/staged-content.json` while the matching About
and legal-page drafts await publication in Site Studio. Published replacements
win automatically. Production never reads this preview overlay. Deploy the new
`public/images/about.jpg` asset before publishing the About draft. The legal
records are deliberately placeholders, not approved policy text. The future
Login destination is `https://site.insideedgehockey.com/myieht/dashboard`; its
identity allowlist change lives on `codex/ieht-dashboard-return` in Apps Hub.

### Customer program hierarchy

Customers register for an individual age-group program. The database retains the
`registrations.offerings` name for these records; catalog rows in
`registrations.programs` supply shared descriptions and existing URL slugs.
Folders and Program Groups are internal and are never shown in the public flow.

- `/programs` and homepage featured cards show individual published/closed
  offerings, with an independent fee, birth-year eligibility and destination.
- `/programs/:catalogSlug/:offeringId` is the canonical program detail route.
  `/programs/:catalogSlug` remains a list of that catalog's available programs,
  preserving existing links. Draft and archived data stays behind published views.
- `program_type` is read from `published_offerings`: Clinics show their exact
  sessions (including cancellations); Teams show registration information without
  a session section. Customer calendars, iCal, team pools and tryouts are future work.
- The program hierarchy migration must append `program_type` to
  `registrations.published_offerings` before deploying this branch. Parent catalog
  IDs, offering IDs and session IDs remain stable.

The new rendering tests use synthetic data; they do not create live registrations.
