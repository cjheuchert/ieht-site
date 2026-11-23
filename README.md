# Inside Edge public website

Next.js App Router, React, strict TypeScript, Tailwind CSS, and pnpm. Run commands from this repository.

## Ownership

Public website, outside Apps Hub. SiteGovern owns editorial content and media; Registrations owns programs, offerings, sessions, and enrolments. No staff login or CMS is implemented here.

Database schemas: site_ieht (published views only). Server-only POSTGRES_URL is required. Internal apps also require NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY; SiteGovern uploads require SUPABASE_SERVICE_ROLE_KEY. See .env.example.

## Development

pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm typecheck
pnpm build

## Deployment

GitHub: https://github.com/cjheuchert/ieht-site
Vercel project: ieht-site
Staging custom domain: site.insideedgehockey.com. Add this domain to the ieht-site Vercel project and use the DNS record Vercel provides.

The staging pages use noindex while the existing website serves insideedgehockey.com and www.insideedgehockey.com. At cutover, update the public origin and review indexing and domain redirects.

Middleware uses Next.js proxy.ts. Staff authorization is also enforced in every protected page, server action, and API; proxy is not the sole authorization boundary.

## Local design preview

With no database configured, run `IEHT_LOCAL_PREVIEW=1 pnpm dev` to preview the
redesign using the existing program and editorial seed content. This mode is
restricted to development and displays a notice. It never creates offerings,
prices, dates, enrolments, or database records. The fixture is in
`lib/preview-content.json`; configured environments always use published views.
