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
Custom domain: www.insideedgehockey.com
Apex insideedgehockey.com redirects to www after the replacement website is approved for launch. Leave the existing public domain serving the legacy website during preview review.

Middleware uses Next.js proxy.ts. Staff authorization is also enforced in every protected page, server action, and API; proxy is not the sole authorization boundary.
