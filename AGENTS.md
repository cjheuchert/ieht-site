# IEHT

## Scope

Public IEHT website.
Public content belongs in site_ieht and is managed through PUCK Site Studio. Read only published views under the ieht_website database role. This public site is not an Apps Hub application. Do not add an admin or login system.

This directory is an independent Git repository and Vercel project. Run commands here, never initialize Git in the parent IEHT Apps Suite folder. Read the parent AGENTS.md when working in the suite workspace.

## Suite contracts

- Authentication is owned exclusively by ieht-apps-hub. Other apps must integrate with central identity rather than implementing separate login systems.
- The identity schema is the source of truth for users, app access, memberships, roles, and permissions. Enforce authorization server-side for every protected page, action, and API.
- Never use public for new application-owned data unless explicitly required. Apply reviewed versioned migrations only within this application’s schema ownership.
- Inspect both repositories before changing an integration and verify all modified projects.
- Keep secrets in environment configuration, never committed files or NEXT*PUBLIC* variables. Commit only placeholder .env.example values.

## Development

- Next.js App Router, React, strict TypeScript, Tailwind CSS, and pnpm. Prefer server components; add client boundaries only where needed.
- Install with pnpm install --frozen-lockfile. Use pnpm dev, pnpm typecheck, and pnpm build.
- Run typecheck and production build before publishing changes. A scaffold build does not verify identity or database integration.
- Keep pnpm-lock.yaml committed. Keep node_modules, .next, .vercel, and environment secrets ignored.
- Link only this directory to its matching Vercel project; verify the Git remote and Vercel project before deployment.

## Current implementation

Inspect the active source and migrations. Keep content and operational data ownership separate. Never claim a deployed or authenticated workflow is verified based only on a local build.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Action control design

NEVER use hyperlink-style buttons. Every action control, including secondary actions, back controls, detail actions, filter reset, and booking help, must use filled button styling from the shared design tokens (`btn` / `puck-button`). Buttons must never gain an underline on hover; use the established subtle expansion interaction. Preserve ordinary editorial links and navigation links as links.
