# DevHunter — Personal Job & Internship Application Tracker

**DevHunter** is a fullstack web app for developers to track, organize, and monitor job and internship applications from one dashboard.

Built with **Vite + React**, **Express**, **TypeScript**, **Tailwind CSS v4**, **Prisma ORM**, and **PostgreSQL**.

---

## Features

- CRUD applications (company, role, status, link, notes)
- Inline status updates: Applied / Interview / Offer / Rejected
- Metric summary widgets and per-status filters
- Live search by company or role
- Skeleton loading, toast notifications, error recovery
- Light-first design system with design tokens and a custom logo

---

## Tech Stack

- **Frontend:** [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Backend:** [Express](https://expressjs.com/) + TypeScript (`tsx`)
- **Database & ORM:** PostgreSQL & [Prisma](https://www.prisma.io/)
- **Validation:** [Zod](https://zod.dev/)

---

## Project Structure

```
devhunter/
├── client/          # Vite + React SPA (:5173)
└── server/          # Express API (:4000)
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

| Variable | Purpose |
|---|---|
| `PORT` | API port (default `4000`) |
| `DATABASE_URL` | Runtime PostgreSQL connection. On Supabase use the pooler host, port `6543`, with `?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL` | Direct connection for `prisma migrate`. On Supabase use port `5432` |
| `CLIENT_ORIGIN` | Comma-separated allowed browser origins |
| `API_KEY` | Shared secret checked via `x-api-key` on every `/api/*` route except `/api/health` |
| `VITE_API_URL` | Client-side API base URL. Empty in dev (proxy); set it on the static host |
| `VITE_API_KEY` | Client-side `x-api-key` header; must match `API_KEY` on the server |

### 3. Database

```bash
npm run db:deploy -w server    # prisma migrate deploy
```

### 4. Run both apps

```bash
npm run dev
```

- Client: [http://localhost:5173](http://localhost:5173)
- API health: [http://localhost:4000/api/health](http://localhost:4000/api/health)

Run one side only with `npm run dev:client` / `npm run dev:server`. Run server tests with `npm test -w server`.

---

## Deployment

**API → Render** (`render.yaml` in the repo root)

1. Create a Render Blueprint from this repository.
2. Fill in `DATABASE_URL`, `DIRECT_URL`, `CLIENT_ORIGIN` (the Vercel URL), and `API_KEY` when prompted.
3. Run `npm run db:deploy -w server` once against the Supabase direct URL, or use a Render pre-deploy command.

**Database → Supabase**

- Copy both connection strings from *Project Settings → Database*.
- Runtime URL uses the pooler (port `6543`); migrations use the direct URL (port `5432`).

**Client → Vercel**

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables:
  - `VITE_API_URL=https://<your-render-service>.onrender.com`
  - `VITE_API_KEY=<same value as API_KEY>`

---

## License

[MIT](LICENSE)

