# Project: DevHunter

Personal job & internship application tracker with cookie-based multi-user auth, light-first design system, and Supabase PostgreSQL persistence.

## Tech Stack
- **Client (`client/`):** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Lucide Icons, `oxlint`
- **Server (`server/`):** Node.js 24 (ESM, native TypeScript execution for tests), Express 5, Zod 4, Prisma 6, PostgreSQL (Supabase)

## Commands
- Dev (client + server): `npm run dev`
- Dev (single side): `npm run dev:client` / `npm run dev:server`
- Build (all): `npm run build`
- Lint (all): `npm run lint` (`oxlint` on client + `tsc --noEmit` on server)
- Server tests: `npm test -w server` (`node --test "src/**/*.test.ts"`)
- Apply DB migrations: `npm run db:deploy -w server`
- Create DB migration (dev): `npm run db:migrate -w server`

## Folder Map

```text
devhunter/
├── .md/
│   ├── PRD/PRD.md          # Product scope, persona, non-goals
│   ├── DESIGN/design.md    # Visual tokens, components, logo spec
│   └── DB/schema.md        # PostgreSQL schema & Supabase connection guide
├── api/
│   └── index.mjs           # Vercel serverless entrypoint importing server/dist/index.js
├── vercel.json             # Same-origin root Vercel build & rewrite config
├── client/
│   ├── public/logos/       # Brand SVGs (logo.svg, logo-mono.svg)
│   └── src/
│       ├── context/        # AuthContext (session state + login/register/logout)
│       ├── components/
│       │   ├── layout/     # Navbar, RequireAuth, AppShell
│       │   ├── applications/ # Feature components (Card, Table, Form, StatCard, StatusBadge, StatusPillSelect, Toolbar)
│       │   ├── charts/     # Hand-crafted SVG charts (Sparkline, StatusFunnel)
│       │   └── ui/         # Reusable primitives (Button, Chip, ConfirmDialog, Field, Input, Logo, Toast)
│       ├── lib/            # analytics.ts, api.ts, auth.ts, avatar.ts, button.ts, status.ts, useApplications.ts, useToast.ts
│       └── pages/          # Route pages (Landing, Login, Applications, Dashboard)
└── server/
    ├── docs/               # openapi.json (OpenAPI 3.0.3 spec)
    ├── prisma/             # schema.prisma + SQL migrations
    ├── tsconfig.build.json # Emits server/dist/*.js for Vercel serverless deployment
    └── src/
        ├── config/         # db.ts (Prisma globalThis singleton)
        ├── lib/            # password.ts (scrypt hashing & admin seed)
        ├── middleware/     # auth.ts (requireSession), errorHandler.ts, rateLimit.ts
        ├── routes/         # auth.ts, applications.ts (+ colocated *.test.ts)
        ├── schemas/        # application.ts (+ colocated *.test.ts)
        └── index.ts        # Express bootstrap + default app export
```

## Code Conventions
- Functional React components with hooks; named exports only for pages/components (`oxlint` `react/only-export-components` enabled — keep hooks/contexts separate from component files when needed).
- All client colors and shadows flow through Tailwind v4 `@theme` tokens in `client/src/index.css` — never introduce raw `bg-slate-*` or un-tokenized hex values.
- Use native `<dialog>` + `showModal()` for modals and confirmations (`ApplicationForm`, `ConfirmDialog`) so focus trap, `Esc`, and `::backdrop` work natively.
- Server uses `.ts` relative import extensions (`server/tsconfig.json` has `rewriteRelativeImportExtensions: true` + `noEmit: true` for `lint`/`test`/`tsx`, while `server/tsconfig.build.json` emits ESM `.js` to `server/dist/`).
- Colocate server tests next to the module they test (`*.test.ts`). Inject lightweight repo dependencies (`ApplicationRepo`, `AuthRepo`) so route/middleware tests run fast without a live DB.
- Keep `applicationUpdateSchema` free of `.default(...)` so partial `PATCH` payloads never overwrite omitted fields.

## Boundaries
- Never commit `.env`, `server/.env`, `client/.env`, or secrets.
- Never hardcode credentials in source or tests.
- Never expose `http:`/`https:`-unchecked URLs in `<a href>` (validate protocol in Zod and client).
- Only use `prisma migrate deploy` (via `DIRECT_URL`) on hosted/Supabase DB when applying existing migrations, never `migrate reset`.
- Always run `npm test -w server && npm run lint && npm run build` after code changes.
