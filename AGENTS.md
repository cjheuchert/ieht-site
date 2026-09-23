# IEHT

## Scope

Public IEHT website.
Public site content belongs in a dedicated site_* schema managed through SiteGovern; the exact schema is not configured yet. Do not add an admin or login system.

This directory is an independent Git repository and Vercel project. Run commands here, never initialize Git in the parent IEHT Apps Suite folder. Read the parent AGENTS.md when working in the suite workspace.

## Suite contracts

- Authentication is owned exclusively by ieht-apps-hub. Other apps must integrate with central identity rather than implementing separate login systems.
- The identity schema is the source of truth for users, app access, memberships, roles, and permissions. Enforce authorization server-side for every protected page, action, and API.
- Never use public for new application-owned data unless explicitly required. Do not invent or migrate a schema during scaffold work.
- Inspect both repositories before changing an integration and verify all modified projects.
- Keep secrets in environment configuration, never committed files or NEXT_PUBLIC_ variables. Commit only placeholder .env.example values.

## Development

- Next.js App Router, React, strict TypeScript, Tailwind CSS, and pnpm. Prefer server components; add client boundaries only where needed.
- Install with pnpm install --frozen-lockfile. Use pnpm dev, pnpm typecheck, and pnpm build.
- Run typecheck and production build before publishing changes. A scaffold build does not verify identity or database integration.
- Keep pnpm-lock.yaml committed. Keep node_modules, .next, .vercel, and environment secrets ignored.
- Link only this directory to its matching Vercel project; verify the Git remote and Vercel project before deployment.

## Scaffold boundary

Only a minimal root page is implemented. Do not describe authentication, database access, or product workflows as configured. Add dependencies and directories only when a feature needs them.
