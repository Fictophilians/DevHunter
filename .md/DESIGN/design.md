# Design — DevHunter

> Peta visual & sistem desain. Sumber kebenaran untuk warna, tipografi, komponen, dan perilaku UI.
> Terakhir diperbarui: 2026-11-29

---

## 1. Tujuan

Dashboard personal untuk melacak lamaran kerja/magang. Satu pengguna, satu layar utama, tiga aksi inti: **tambah**, **ubah status**, **hapus**.

Prinsip:
- **Satu layar, tanpa navigasi.** Semua yang dibutuhkan ada di halaman utama. Tidak ada sidebar sampai ada route kedua.
- **Data dulu, dekorasi belakangan.** Angka dan status harus terbaca dalam <1 detik.
- **Gerak hanya untuk memberi umpan balik.** Tidak ada animasi dekoratif.

---

## 2. Referensi

| Referensi | Yang diambil |
|---|---|
| [Internshala — Job application tracker](https://dribbble.com/shots/27921716-Internshala-Job-application-tracker) | Baris statistik di atas, chip status berwarna, kartu lamaran dengan logo perusahaan |
| [Trackly — Job Application Tracker](https://dribbble.com/shots/27584947-Trackly-Job-Application-Tracker) | Toolbar pencarian + filter, hirarki tipografi yang tenang, kartu bersudut lembut |

**Catatan:** kedua tautan tidak dapat diambil otomatis (Dribbble memblokir fetch). Yang di atas adalah pola umum kedua shot tersebut. Kalau ada detail spesifik yang kamu suka (mis. kolom kanban, sidebar, tabel), bilang — akan disesuaikan.

**Yang TIDAK diambil:** sidebar navigasi, grafik analitik, onboarding multi-step. Belum ada gunanya untuk 1 halaman.

---

## 3. Arah Visual

**Light-first, tenang, satu aksen.**

Alasan: halaman ini dibaca pagi hari sambil ngelamar kerja, bukan dipakai 8 jam seperti code editor. Latar terang + kontras rendah lebih nyaman untuk pemindaian cepat.

Tema gelap **ditunda** sampai token stabil. Struktur token di bawah sudah siap untuk itu (semua warna lewat variabel).

---

## 4. Design Tokens

Didefinisikan di `client/src/index.css` sebagai CSS variables + `@theme` Tailwind v4.

### 4.1 Warna — Permukaan & Teks

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--canvas` | `#F6F7F9` | Latar halaman |
| `--surface` | `#FFFFFF` | Kartu, modal, input |
| `--surface-muted` | `#F1F3F6` | Header tabel, hover baris, skeleton |
| `--border` | `#E4E7EC` | Garis default |
| `--border-strong` | `#D0D5DD` | Input focus-idle, pemisah tegas |
| `--text` | `#101828` | Judul, angka |
| `--text-secondary` | `#475467` | Body, label form |
| `--text-muted` | `#98A2B3` | Placeholder, metadata, tanggal |

### 4.2 Warna — Aksen

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--accent` | `#4F46E5` | Tombol primer, link, focus ring |
| `--accent-hover` | `#4338CA` | Hover tombol primer |
| `--accent-subtle` | `#EEF2FF` | Latar chip aktif, highlight |
| `--accent-text` | `#3730A3` | Teks di atas `--accent-subtle` |

### 4.3 Warna — Status

Setiap status = `bg` + `text` + `dot`. Kontras teks ≥ 4.5:1 terhadap `bg`.

| Status | Label | bg | text | dot |
|---|---|---|---|---|
| `APPLIED` | Applied | `#EFF6FF` | `#1D4ED8` | `#3B82F6` |
| `INTERVIEW` | Interview | `#FFFBEB` | `#B45309` | `#F59E0B` |
| `OFFER` | Offer | `#ECFDF5` | `#047857` | `#10B981` |
| `REJECTED` | Rejected | `#FFF1F2` | `#BE123C` | `#F43F5E` |

Status tidak pernah dibedakan **hanya** lewat warna — selalu ada label teks.

### 4.4 Tipografi

Keluarga: `Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`
Mono (angka metrik): `ui-monospace, "JetBrains Mono", monospace` — opsional, hanya untuk angka besar.

| Peran | Size / Line-height | Weight | Tracking |
|---|---|---|---|
| Display (angka metrik) | 30 / 36 | 600 | -0.02em |
| H1 (judul halaman) | 24 / 32 | 600 | -0.02em |
| H2 (judul modal) | 18 / 28 | 600 | -0.01em |
| Body | 14 / 22 | 400 | 0 |
| Body strong (role) | 15 / 22 | 600 | 0 |
| Small (label, meta) | 13 / 18 | 500 | 0 |
| Micro (tanggal, hint) | 12 / 16 | 400 | 0 |

Angka metrik pakai `font-variant-numeric: tabular-nums`.

### 4.5 Spasi

Skala 4px: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`.

| Konteks | Nilai |
|---|---|
| Padding kartu | 20 |
| Gap grid kartu | 16 |
| Jarak antar-section | 32 |
| Padding halaman (mobile / desktop) | 16 / 24 |
| Padding modal | 24 |

### 4.6 Radius

| Elemen | Radius |
|---|---|
| Input, tombol kecil | 8 |
| Tombol, kartu | 12 |
| Modal | 16 |
| Chip / pill | 999 |

### 4.7 Bayangan

| Token | Nilai |
|---|---|
| `--shadow-sm` | `0 1px 2px rgba(16,24,40,.06)` |
| `--shadow-md` | `0 4px 12px rgba(16,24,40,.08)` |
| `--shadow-lg` | `0 24px 48px rgba(16,24,40,.16)` |

Kartu: `--shadow-sm` + `--border`. Hover: `--shadow-md`, border jadi `--border-strong`.

### 4.8 Gerak

| Interaksi | Durasi | Easing |
|---|---|---|
| Hover / fokus | 150ms | `ease-out` |
| Modal masuk | 200ms | `ease-out` (opacity + scale .98→1) |
| Toast masuk | 200ms | `ease-out` (translateY 8px→0) |

Semua transisi dibungkus `@media (prefers-reduced-motion: reduce)` → `transition: none`.

---

## 5. Layout

### 5.1 App Shell

```
┌─────────────────────────────────────────┐
│ Header (sticky, 64px)                   │
│  [logo] DevHunter          [+ Tambah]   │
├─────────────────────────────────────────┤
│ max-width 1200, padding 24              │
│                                         │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐           │  ← stat row
│  │ 42 │ │  6 │ │  2 │ │ 11 │           │
│  └────┘ └────┘ └────┘ └────┘           │
│                                         │
│  [🔍 cari…]  (Semua)(Applied)(…)        │  ← toolbar
│                                         │
│  ┌──────┐ ┌──────┐ ┌──────┐             │
│  │ card │ │ card │ │ card │             │  ← grid
│  └──────┘ └──────┘ └──────┘             │
└─────────────────────────────────────────┘
```

- **Tanpa sidebar.** Header sticky `top: 0`, `backdrop-filter: blur(8px)`, latar `--surface` @ 85% opacity, border bawah.
- Konten maksimal 1200px, terpusat.
- Footer minimal: versi + link repo. Opsional.

### 5.2 Grid Responsif

| Breakpoint | Stat row | Kartu |
|---|---|---|
| < 640 | 2 kolom | 1 kolom |
| 640–1023 | 4 kolom | 2 kolom |
| ≥ 1024 | 4 kolom | 3 kolom |

### 5.3 Z-index

| Lapisan | Nilai |
|---|---|
| Header | 10 |
| Dropdown/popover | 20 |
| Modal (`<dialog>`) | native |
| Toast | 50 |

---

## 6. Komponen

### 6.1 `StatCard`
- Label 12px `--text-muted` uppercase tracking 0.04em.
- Angka 30px/600 tabular-nums, warna: Total `--text`, Interview `--status-interview-text`, Offer `--status-offer-text`, Rejected `--status-rejected-text`.
- Latar `--surface`, border `--border`, radius 12, padding 20.
- Tanpa ikon. Tanpa sparkline. (Bisa ditambah kalau ada data historis.)

### 6.2 `Toolbar`
- **Search**: input dengan ikon kaca pembesar 16px, tinggi 40, radius 8. Placeholder: "Cari perusahaan atau posisi…". Debounce 200ms (opsional; 1 halaman, filter lokal instan sudah cukup).
- **Filter**: segmented chips, bukan `<select>`. `(Semua) (Applied) (Interview) (Offer) (Rejected)`.
  - Chip aktif: `--accent-subtle` bg, `--accent-text`, border `--accent`.
  - Chip idle: `--surface`, `--text-secondary`, border `--border`.
  - Setiap chip menampilkan jumlah: `Applied 12`.
- Alasan ganti dari `<select>`: 5 opsi, semuanya terlihat sekaligus, satu klik bukan dua.

### 6.3 `ApplicationCard`
```
┌──────────────────────────────────┐
│ [G]  Frontend Engineer       ⋯   │  ← avatar inisial + role + menu
│      Gojek · 12 Nov 2026         │
│                                  │
│  ● Interview                     │  ← status pill
│                                  │
│  "Referral dari senior…"         │  ← notes (max 2 baris, clamp)
│  Lihat lowongan ↗                │
└──────────────────────────────────┘
```
- Avatar: kotak 36px radius 8, inisial huruf pertama perusahaan, warna deterministik dari hash nama (pilih dari 6 warna turunan palet status).
- Role: 15px/600, truncate 1 baris.
- Company + tanggal: 13px `--text-muted`.
- Status pill: 12px/500, dot 6px, radius 999.
- Notes: 13px, `line-clamp-2`, hanya render kalau ada.
- Aksi: tombol hapus muncul saat hover/fokus (di mobile selalu tampil). Pakai ikon `Trash2` 16px, `--text-muted` → `#BE123C` saat hover.
- Seluruh kartu bisa diklik untuk buka detail — **ditunda** sampai ada halaman detail.

### 6.4 `ApplicationForm` (modal)
- Pakai elemen native `<dialog>` + `showModal()`. Dapat gratis: Esc, focus trap, `::backdrop`, `aria-modal`.
- Lebar 480px, radius 16, padding 24, `--shadow-lg`.
- Field: Perusahaan\*, Posisi\*, Status (select), Link lowongan, Catatan (textarea 3 baris).
- Label di atas input, 13px/500 `--text-secondary`. Wajib ditandai `*` + `aria-required`.
- Tinggi input 40, radius 8, border `--border-strong`; fokus: border `--accent` + ring 3px `--accent` @ 20%.
- Error validasi: teks 12px `#BE123C` di bawah field, `aria-describedby`, `aria-invalid="true"`.
- Tombol: primer "Simpan" (full width), sekunder "Batal". Saat submit: label → "Menyimpan…", tombol disabled.

### 6.5 `Toast`
- Posisi: kanan bawah, `bottom: 24; right: 24`, stack vertikal gap 8.
- Lebar maks 360, radius 12, padding 12 16, `--shadow-md`, border kiri 3px (hijau/merah).
- Isi: ikon + pesan 13px. Auto-dismiss 3 detik. Klik untuk tutup.
- Varian: `success` (Offer green), `error` (Rejected red).
- `role="status"` + `aria-live="polite"`.

### 6.6 `EmptyState`
- Ikon `Briefcase` 32px `--text-muted`, teks 14px `--text-secondary`, tombol primer "Tambah lamaran pertama".
- Dua varian teks: belum ada data vs filter tidak cocok (yang kedua tanpa CTA, plus link "Reset filter").

### 6.7 `Skeleton`
- Bentuk persis seperti kartu (tinggi sama), latar `--surface-muted`, `animate-pulse`.
- Render 6 buah saat load pertama.

### 6.8 Tombol

| Varian | bg | text | border | Hover |
|---|---|---|---|---|
| Primer | `--accent` | `#FFF` | – | `--accent-hover` |
| Sekunder | `--surface` | `--text-secondary` | `--border-strong` | bg `--surface-muted` |
| Ghost/ikon | transparan | `--text-muted` | – | bg `--surface-muted` |
| Danger (ikon) | transparan | `--text-muted` | – | text `#BE123C` |

Tinggi: 40 (default), 32 (small). Radius 8. Padding horizontal 16.
Disabled: opacity 50%, `cursor: not-allowed`.

---

## 7. State & Interaksi

| Aksi | Sukses | Gagal |
|---|---|---|
| Tambah lamaran | Modal tutup, kartu muncul di atas, toast "Lamaran ditambahkan" | Modal tetap terbuka, error di field / banner, tombol aktif lagi |
| Ubah status | Pill langsung berubah (optimistic), toast "Status → Interview" | Pill balik ke nilai lama, toast error |
| Hapus | Konfirmasi → kartu hilang, toast "Lamaran dihapus" | Kartu tetap, toast error |
| Muat awal | Skeleton 6 kartu | Banner error + tombol "Coba lagi" |

**Aturan:** setiap aksi yang mengubah data **wajib** punya umpan balik terlihat. Tidak ada kegagalan senyap.

**Konfirmasi hapus:** memakai komponen reusable `<ConfirmDialog>` berbasis `<dialog>`.

---

## 8. Aksesibilitas

- Kontras teks ≥ 4.5:1, teks besar ≥ 3:1.
- Focus ring: `outline: 2px solid var(--accent); outline-offset: 2px` — jangan pernah `outline: none` tanpa pengganti.
- Tombol ikon wajib `aria-label` deskriptif ("Hapus Frontend Engineer di Gojek").
- Modal: `<dialog>` native → `aria-modal`, Esc, focus trap gratis.
- Toast: `role="status"`, `aria-live="polite"`.
- Status tidak pernah warna-saja.
- Target sentuh ≥ 40×40px.
- `prefers-reduced-motion` dihormati.
- Semua form field punya `<label>` terhubung (bukan placeholder sebagai label).

---

## 9. Logo & Brand

**Keputusan: diambil sendiri oleh agent.** Arah ditetapkan di sini, tidak menunggu input lagi.

### 9.1 Konsep mark — "bidik"

**Keputusan diambil, tidak menunggu input lagi.**

Bukan briefcase. Terlalu generik (dipakai semua app lamaran kerja) dan sudah jadi ikon `Briefcase` di Lucide — logo akan terlihat seperti sekadar icon library.

Mark = **empat sudut viewfinder yang membentuk huruf "D" implisit**, dengan satu titik aksen di tengah.

```
  ┌           ┐
      ·            ← titik aksen, satu-satunya warna di mark
  └           ┘
```

Alasan:
- **"Hunter"** = membidik, memfokuskan. Sudut bidik menyampaikan itu tanpa ikon target klise atau senjata.
- **"D"** terbentuk dari tiga sudut + sisi kanan terbuka — terbaca sebagai monogram tanpa jadi monogram kaku.
- **Titik aksen** = lamaran yang sedang dibidik.
- Hanya 5 bentuk → tetap tajam di 16px. Crosshair+briefcase jadi blob di ukuran itu.
- Tidak ada `fill` di sudut → aman di latar terang maupun gelap.
- Geometri lurus, tanpa kurva dekoratif → terasa modern, bukan ilustratif.

**SVG final** (`client/public/logos/logo.svg`, grid 24×24):

```svg
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M9 3H6a3 3 0 0 0-3 3v3M15 3h3a3 3 0 0 1 3 3v3M9 21H6a3 3 0 0 1-3-3v-3M15 21h3a3 3 0 0 0 3-3v-3"
        stroke="currentColor" stroke-width="2" stroke-linecap="square"/>
  <circle cx="12" cy="12" r="1.8" fill="#4F46E5"/>
</svg>
```

Spesifikasi: `stroke-width: 2`, `stroke-linecap: square`, `fill: none` (kecuali titik). Sudut luar radius 3, panjang sisi 6. Titik `r=1.8` di `(12,12)`.

Varian mono: ganti `fill="#4F46E5"` → `fill="currentColor"`.

Favicon: mark putih di atas kotak `#4F46E5` radius 6, kanvas 32×32.

### 9.2 Wordmark
"DevHunter" — Inter 700, 18px, tracking -0.02em, warna `--text`.
Mark 28px + gap 10px + wordmark. Vertikal center.
Huruf "H" **tidak** diberi aksen — titik di mark sudah cukup jadi satu-satunya aksen. Dua aksen = berisik.

### 9.3 Deliverable
| File | Isi |
|---|---|
| `client/public/logos/logo.svg` | Mark 24×24, sudut `currentColor`, titik `#4F46E5` |
| `client/public/logos/logo-mono.svg` | Versi semua `currentColor` (untuk favicon gelap / print) |
| `client/public/favicon.svg` | Mark putih di atas kotak `--accent` radius 6, 32×32 |
| `.md/DESIGN/design.md` §9 | Aturan pakai |

Aturan pakai:
- Clear space = 25% tinggi mark di semua sisi.
- Ukuran minimum 16px. Di bawah itu pakai favicon saja.
- Jangan dirotasi, jangan diberi shadow, jangan diberi gradien.

### 9.4 Nada brand
Tenang, rapi, sedikit teknis. Bukan playful, bukan korporat kaku.
Hindari: gradien pelangi, emoji di UI, ilustrasi 3D, maskot, dan mark yang butuh >6 bentuk agar terbaca.

### 9.5 Pemakaian di UI
- Header: mark 28px + wordmark.
- Favicon: mark putih di kotak aksen.
- Empty state: mark versi besar 48px `--text-muted`, tanpa wordmark.
- Loading: mark dengan `animate-pulse` — **jangan** spinner.

---

## 10. Yang Sengaja Tidak Dikerjakan

| Item | Alasan | Kapan ditambah |
|---|---|---|
| Dark mode | Token sudah siap, permintaan belum ada | Setelah token stabil & ada waktu |
| Sidebar / multi-route | 1 halaman | Saat ada halaman detail/statistik |
| Kanban board | Butuh drag & drop + library | Kalau user minta pipeline visual |
| Grafik tren lamaran | Butuh data historis | Setelah ≥3 bulan data |
| Ilustrasi kustom | Mahal, tidak menambah fungsi | Tidak perlu |
| Animasi dekoratif | Mengganggu pemindaian cepat | Tidak perlu |
| i18n | Satu pengguna | Kalau ada pengguna lain |
