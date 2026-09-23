# IEHT

Public IEHT website.

Public site content belongs in a dedicated site_* schema managed through SiteGovern; the exact schema is not configured yet. Do not add an admin or login system.

## Local development

Use Node.js 22 or newer and pnpm 12.3.4.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm build
```

The starter requires no environment variables. It contains a root layout, stylesheet, and home page; authentication, persistence, and product workflows are not implemented.

## Deployment

Vercel project: [ieht-site](https://vercel.com/cjheuchertoperations/ieht-site). GitHub: [cjheuchert/ieht-site](https://github.com/cjheuchert/ieht-site).

This project has its own private GitHub repository, cjheuchert/ieht-site. Use the Next.js preset in Vercel with this repository root as the root directory. Local linkage lives in ignored .vercel/project.json. Central authentication belongs to ieht-apps-hub; do not create separate login systems here.
