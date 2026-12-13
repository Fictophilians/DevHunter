# DevHunter — Personal Job & Internship Application Tracker

**DevHunter** is a fullstack web app for developers to track, organize, and monitor job and internship applications from one dashboard.

Built with **Vite + React**, **Express**, **TypeScript**, **Tailwind CSS v4**, **Prisma ORM**, and **Supabase PostgreSQL**.

## Tampilan

Landing page dengan specimen dashboard dari komponen aplikasi asli:

![Landing DevHunter dengan specimen dashboard](docs/images/landing.jpg)

Workspace lamaran — metrik ringkasan, pencarian, filter status, dan tabel:

![Workspace lamaran DevHunter](docs/images/workspace.jpg)

Formulir tambah lamaran dengan pratinjau baris yang mengikuti isian:

![Formulir lamaran baru DevHunter](docs/images/dialog.jpg)

---

## Features

- Public landing page (`/`) and cookie-session auth (`/login` & `/register`) with `scrypt` password hashing
- Public registration with automatic sign-in and per-user data isolation (`Application.userId`)
- App shell (`/app` & `/app/dashboard`) with responsive sidebar/bottom navigation
- Application CRUD (company, role, status, applied date, link, notes) with inline status updates and optimistic rollback
- Analytics dashboard (`/app/dashboard`) with response rate KPI, hand-crafted SVG weekly sparkline, and status funnel
- Search (`/` shortcut), status filter chips, sorting, Card / Table view toggle, CSV export, native `<dialog>` modals, view-matched skeleton loading, and portal toast notifications
- Light-first design system with Tailwind v4 tokens, reduced-motion support, and custom "bidik" brand mark

---

## Tech Stack

- **Frontend:** [Vite](https://vite.dev/) + [React](https://react.dev/) + [React Router](https://reactrouter.com/) + TypeScript
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Backend:** [Express](https://expressjs.com/) + TypeScript (`tsx`)
- **Database & ORM:** [Supabase](https://supabase.com/) PostgreSQL & [Prisma](https://www.prisma.io/)
- **Validation:** [Zod](https://zod.dev/)

---

## Project Structure

```text
devhunter/
├── .md/
│   ├── PRD/PRD.md            # Product scope, flows, non-goals
│   ├── DESIGN/design.md      # Visual tokens, components, brand mark
│   └── DB/schema.md          # PostgreSQL schema & Supabase connection guide
├── client/                   # Vite + React SPA (:5173)
│   ├── public/logos/         # Brand mark SVGs
│   └── src/
│       ├── context/          # AuthContext
│       ├── components/
│       │   ├── applications/ # ApplicationCard, ApplicationForm, ApplicationsList, ApplicationTable, CompanyAvatar, MetricStrip, StatusBadge, StatusPillSelect, Toolbar
│       │   ├── auth/         # AuthArtwork, AuthShell
│       │   ├── charts/       # Sparkline, StatusFunnel (hand-crafted SVG)
│       │   ├── landing/      # DashboardSpecimen, FaqSection, SectionHeader, SiteFooter, StatusFeatureRow, WorkflowRow, specimen
│       │   ├── layout/       # AppShell, Navbar, RequireAuth
│       │   └── ui/           # Button, Chip, ConfirmDialog, Field, Input, Logo, Reveal, Toast
│       ├── lib/              # analytics.ts, api.ts, auth.ts, button.ts, exportCsv.ts, focusFirstInvalid.ts, status.ts, useApplications.ts, useFadeSwap.ts, useLogout.ts, useReveal.ts, useToast.ts (+ tests)
│       └── pages/            # Landing, Login, Applications, Dashboard
├── server/                   # Express API (:4000)
│   ├── docs/openapi.json     # OpenAPI 3.0.3 API specification
│   ├── prisma/               # schema.prisma + SQL migrations
│   └── src/
│       ├── config/           # db.ts (Prisma singleton)
│       ├── lib/              # password.ts (scrypt & admin seed)
│       ├── middleware/       # auth.ts (requireSession), errorHandler.ts, rateLimit.ts
│       ├── routes/           # auth.ts, applications.ts (+ colocated tests)
│       ├── schemas/          # application.ts (+ colocated tests)
│       └── index.ts          # Express bootstrap
├── CLAUDE.md                 # Project conventions & boundaries
└── AGENTS.md                 # Shared agent rules
```

Vite proxies `/api/*` to the Express server in development.

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/Fictophilians/DevHunter.git
cd DevHunter
npm install
```

### 2. Environment

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Never commit `.env` files — they are gitignored.

| Variable | Purpose |
|---|---|
| `PORT` | API port (default `4000`) |
| `NODE_ENV` | Set to `production` to enable `Secure` flag on session cookies |
| `DATABASE_URL` | Runtime PostgreSQL URL (Supabase pooler `:6543` with `?pgbouncer=true&connection_limit=1`, or local Postgres) |
| `DIRECT_URL` | Direct PostgreSQL URL for `prisma migrate` (Supabase direct `:5432`, or same as `DATABASE_URL` locally) |
| `CLIENT_ORIGIN` | Comma-separated allowed browser origins (`http://localhost:5173`) |
| `ADMIN_USERNAME` | Initial account username seeded on startup |
| `ADMIN_PASSWORD` | Initial account password seeded on startup |
| `VITE_API_URL` | Client-side API base URL. Leave empty in dev (uses Vite proxy) |

### 3. Database (Supabase or local PostgreSQL)

```bash
npm run db:deploy -w server    # applies migrations using DIRECT_URL
```

Never run `prisma migrate reset` against a hosted Supabase database.

### 4. Run both apps

```bash
npm run dev
```

- Client: [http://localhost:5173](http://localhost:5173)
- API health: [http://localhost:4000/api/health](http://localhost:4000/api/health)

### Useful Scripts

```bash
npm run dev:client       # Vite client only
npm run dev:server       # Express API only
npm test -w server       # Server unit & route tests (node:test)
npm test -w client       # Client lib unit tests (node:test)
npm run lint             # oxlint (client) + tsc --noEmit (server)
npm run build            # Typecheck + production bundle
```

---

## API Reference

Full specification in [server/docs/openapi.json](server/docs/openapi.json).

| Method & Path | Auth | Description |
|---|---|---|
| `GET /api/health` | Public | Database connectivity check (`up` / `down`) |
| `POST /api/auth/login` | Public | Verify credentials (`scrypt`), issue `dh_session` cookie |
| `POST /api/auth/register` | Public | Create an account (409 on duplicate), then issue `dh_session` cookie |
| `POST /api/auth/logout` | Public | Delete session record and clear cookie |
| `GET /api/auth/me` | Session | Return authenticated user |
| `GET /api/applications` | Session | List applications ordered by `appliedAt` desc |
| `POST /api/applications` | Session | Create application (`http`/`https` link validation) |
| `PATCH /api/applications/:id` | Session | Partially update application |
| `DELETE /api/applications/:id` | Session | Delete application |

---

## Security Notes

- **Sessions:** `dh_session` uses a 32-byte random hex token hashed with SHA-256 in PostgreSQL (`Session`), `HttpOnly`, `SameSite=Lax`, and `Secure` when `NODE_ENV=production`.
- **Passwords:** Stored as salted `scrypt` (`64`-byte derived key) hashes and verified via `timingSafeEqual`.
- **Accounts:** Public registration auto-signs in the new account. Every application query is scoped to `userId`, so one account can never read or modify another account's rows.
- **Rate limits:** Login is limited to 10 attempts per 15 minutes per IP, registration to 5 per 15 minutes per IP; both return `429` with `Retry-After`.
- **Links & Input:** All API payloads are validated with Zod; `link` rejects non-`http(s)` schemes (blocking `javascript:` / `data:` URLs).

---

## License

[MIT](LICENSE)
