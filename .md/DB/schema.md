# Database Schema — DevHunter (PostgreSQL / Supabase)

Referensi skema basis data DevHunter sesuai [server/prisma/schema.prisma](../../server/prisma/schema.prisma).

---

## 1. Entity Relationship Diagram (ERD)

```text
┌──────────────┐          ┌──────────────┐
│     User     │ 1      N │   Session    │
├──────────────┤──────────┤──────────────┤
│ id (PK)      │          │ id (PK)      │
│ username (UQ)│          │ tokenHash(UQ)│
│ passwordHash │          │ userId (FK)  │
│ createdAt    │          │ expiresAt    │
└──────┬───────┘          │ createdAt    │
       │                  └──────────────┘
       │ 1
       │
       │ N
┌──────▼────────────┐
│    Application    │
├───────────────────┤
│ id (PK)           │
│ userId (FK)       │
│ company           │
│ role              │
│ status (Enum)     │
│ link?             │
│ notes?            │
│ appliedAt (IDX)   │
│ createdAt         │
│ updatedAt         │
└───────────────────┘
```

---

## 2. Enum & Tabel

### Enum `Status`
`APPLIED` · `INTERVIEW` · `OFFER` · `REJECTED`

### Tabel `Application`

| Kolom | Tipe | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `String` (cuid) | Tidak | `cuid()` | Primary Key |
| `userId` | `String` | Tidak | – | FK ke `User.id` (`ON DELETE CASCADE`), diindeks (`[userId, appliedAt]`, `[userId, status]`) |
| `company` | `String` | Tidak | – | Nama perusahaan (1–120 karakter) |
| `role` | `String` | Tidak | – | Posisi yang dilamar (1–120 karakter) |
| `status` | `Status` | Tidak | `APPLIED` | Diindeks (`@@index([status])`) |
| `link` | `String` | Ya | `null` | URL lowongan (`http://` atau `https://` saja) |
| `notes` | `String` | Ya | `null` | Catatan bebas (maks 2000 karakter) |
| `appliedAt` | `DateTime` | Tidak | `now()` | Tanggal lamar, diindeks (`@@index([appliedAt])`) |
| `createdAt` | `DateTime` | Tidak | `now()` | Timestamp pembuatan |
| `updatedAt` | `DateTime` | Tidak | `@updatedAt` | Timestamp update terakhir |

### Tabel `User`

| Kolom | Tipe | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `String` (cuid) | Tidak | `cuid()` | Primary Key |
| `username` | `String` | Tidak | – | Unik (`@unique`), di-seed dari `ADMIN_USERNAME` |
| `passwordHash` | `String` | Tidak | – | Format `<saltHex>:<scryptHex>` |
| `createdAt` | `DateTime` | Tidak | `now()` | Timestamp pembuatan |

### Tabel `Session`

| Kolom | Tipe | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `String` (cuid) | Tidak | `cuid()` | Primary Key |
| `tokenHash` | `String` | Tidak | – | SHA-256 hex dari token cookie 32-byte (`@unique`) |
| `userId` | `String` | Tidak | – | FK ke `User.id` (`ON DELETE CASCADE`), diindeks |
| `expiresAt` | `DateTime` | Tidak | – | Masa berlaku sesi (7 hari), diindeks |
| `createdAt` | `DateTime` | Tidak | `now()` | Timestamp pembuatan |

---

## 3. Koneksi Supabase (Pooler + Direct)

Prisma memisahkan URL runtime dan URL migrasi karena PgBouncer transaction pooler tidak mendukung prepared statements untuk DDL migrasi:

- `DATABASE_URL`: Supabase pooler (port `6543`) + `?pgbouncer=true&connection_limit=1`
- `DIRECT_URL`: Supabase direct host (port `5432`) untuk `prisma migrate deploy` / `prisma migrate dev`
