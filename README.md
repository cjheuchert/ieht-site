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

## MyIEHT customer portal

`/myieht/dashboard` is the customer overview. `/myieht/players` manages canonical PlayerDB players and immediate exact-match linking; `/myieht/registrations` shows linked players' registrations and Clinic session dates; `/myieht/billing` shows only the current payer's invoices and recorded-payment receipts. Printable invoice and receipt pages support the browser's Save as PDF option. No payment checkout or synthetic receipts are created here.

Authentication remains exclusively at `identity.insideedgehockey.com`. The portal uses the shared Supabase project (`NEXT_PUBLIC_SUPABASE_URL` and its publishable/anonymous `NEXT_PUBLIC_SUPABASE_ANON_KEY`) to verify the user and MFA, with refresh cookies handled by the proxy. Production shares the existing `.insideedgehockey.com` session cookie; preview and local cookies stay host-only. Central Identity accepts canonical `/myieht` return paths. There is no separate login UI or preview authentication bypass.

Customer data never uses the public website role. `lib/myieht/rpc.ts` executes an explicit allowlist of parameterized functions through `POSTGRES_URL`, in a transaction with verified JWT claims and `SET LOCAL ROLE authenticated`. PlayerDB and Registrations functions enforce active account status, MFA, current player links, creator controls, and payer ownership independently. Apply the canonical PlayerDB account migration before the MyIEHT registration/billing migration before deploying these routes. The connection must be able to assume the authenticated role; no PostgREST schema exposure is needed.

Players retain immutable eight-digit public IDs. Linked accounts can edit basic player details. Only the original creator sees other linked account names and can remove or restore access; emails and account IDs are not displayed. Exact-match linking failures are committed normally so database rate limits and audit events persist. Removed links cannot be immediately recreated by the removed account.

Only the registration creator can cancel it. Unpaid invoices are voided; recorded payments require a refund review, not an automatic refund. Invoices remain payer-owned even after a player link is removed. Customer actions never accept a payer or creator identity from the browser, and never edit financial records.

Run `pnpm typecheck`, `pnpm test`, and `pnpm build`. The portal auth/action tests use mocked service boundaries; they do not substitute for the separate database permission tests or authenticated browser verification.

`/myieht/account` keeps customer profile, photo, password, authenticator and session controls on the public site. It uses the same central Supabase Auth account; it does not navigate customers to AppHub or implement another login system. Profile changes use narrow `identity.update_my_profile` and `identity.set_my_avatar` functions under the verified authenticated role. Apply the corresponding own-account Identity migration before deploying account editing. Photo uploads use the existing `pfp` bucket with authenticated own-folder policies, center-crop to 400px WebP, and validate the resulting server-side WebP signature and 750KB size limit. No service-role key is used by the portal.
