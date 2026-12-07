# DevHunter — Personal Job & Internship Application Tracker

**DevHunter** is a fullstack web app for developers to track, organize, and monitor job and internship applications from one dashboard.

Built with **Vite + React**, **Express**, **TypeScript**, **Tailwind CSS v4**, **Prisma ORM**, and **Supabase PostgreSQL**.

---

## Features

- Public landing page (`/`) and cookie-session auth (`/login`) with `scrypt` password hashing
- Protected application dashboard (`/app`) with CRUD (company, role, status, applied date, link, notes)
- Inline status updates (Applied / Interview / Offer / Rejected) with optimistic rollback
- Metric summary widgets, real-time search, per-status filter chips, and sorting
- Native `<dialog>` modals (create/edit & `ConfirmDialog`), skeleton loading, and toast notifications
- Light-first design system with Tailwind v4 tokens and custom "bidik" brand mark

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
│       │   ├── layout/       # Navbar, RequireAuth
│       │   ├── applications/ # ApplicationCard, ApplicationForm, StatCard, Toolbar
│       │   └── ui/           # Button, Chip, ConfirmDialog, Field, Input, Logo, Toast
│       ├── lib/              # api.ts, auth.ts, avatar.ts, button.ts, status.ts, useToast.ts
│       └── pages/            # Landing, Login, Applications
├── server/                   # Express API (:4000)
│   ├── prisma/               # schema.prisma + SQL migrations
│   └── src/
│       ├── config/           # db.ts (Prisma singleton)
│       ├── lib/              # password.ts (scrypt & admin seed)
│       ├── middleware/       # auth.ts (requireSession), errorHandler.ts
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
npm run lint             # oxlint (client) + tsc --noEmit (server)
npm run build            # Typecheck + production bundle
```

---

## License

[MIT](LICENSE)
