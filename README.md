# 🎯 DevHunter — Personal Job & Internship Application Tracker

**DevHunter** is a modern fullstack web application designed for developers to track, organize, and monitor job and internship applications in one organized dashboard.

Built with **Vite + React**, **Express**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **PostgreSQL**.

---

## ✨ Features Roadmap

- [x] **Day 1:** Project foundation (Vite + React, TypeScript, Tailwind CSS, Lucide Icons).
- [x] **Day 1.5:** Migrated off Next.js → `client/` (Vite + React) + `server/` (Express) monorepo.
- [x] **Day 2:** PostgreSQL Cloud Database connection & Prisma ORM setup.
- [x] **Day 3:** Application database modeling & schema migrations.
- [x] **Day 4:** RESTful API routes (`GET`, `POST`) with Zod request validation.
- [x] **Day 5:** Update (`PATCH`) & Delete (`DELETE`) API routes with error handling.
- [x] **Day 6:** Dashboard layout, responsive navigation, and header.
- [x] **Day 7:** Interactive modal form to add new applications.
- [x] **Day 8:** Application card grid with status badge indicators.
- [x] **Day 9:** Inline status updater (Applied, Interview, Offer, Rejected) & delete actions.
- [x] **Day 10:** Metric summary widgets (Total, In-Progress, Interview, Rejected).
- [x] **Day 11:** Real-time search by company/role & filter by status.
- [ ] **Day 12:** UX Polish: Skeleton loading states (done) and toast notifications (pending).
- [ ] **Day 13:** Production deployment (client → Vercel, API → Railway/Render).

---

## 🛠️ Tech Stack

- **Frontend:** [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Backend:** [Express](https://expressjs.com/) + TypeScript (`tsx`)
- **Database & ORM:** PostgreSQL & [Prisma](https://www.prisma.io/)
- **Validation:** [Zod](https://zod.dev/)

---

## 📁 Project Structure

```
devhunter/
├── client/          # Vite + React SPA (:5173)
└── server/          # Express API (:4000)
```

Vite proxies `/api/*` to the Express server in development.

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/Fictophilians/DevHunter.git
cd DevHunter
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment
```bash
cp server/.env.example server/.env
```

### 4. Run both apps
```bash
npm run dev
```

- Client: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:4000/api/health](http://localhost:4000/api/health)

Run one side only with `npm run dev:client` / `npm run dev:server`.

---

## 📝 License
MIT
