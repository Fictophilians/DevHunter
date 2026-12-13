# Design — DevHunter

> Peta visual & sistem desain. Sumber kebenaran untuk warna, tipografi, komponen, dan perilaku UI.
> Terakhir diperbarui: 2026-12-09

---

## 1. Tujuan

Pelacak lamaran kerja/magang. Halaman publik menjelaskan produk; aplikasi menangani tiga aksi inti — **tambah**, **ubah status**, **hapus** — plus satu halaman ringkasan.

Prinsip:
- **Monokrom; warna hanya untuk status.** Tidak ada warna dekoratif. Sebuah hue selalu berarti satu status lamaran, tidak pernah sekadar hiasan.
- **Garis, bukan bayangan.** Hierarki digambar dengan border 1px. Shadow hanya dipakai elemen yang benar-benar mengambang di atas halaman (dialog, toast).
- **Data dulu, dekorasi belakangan.** Angka dan status harus terbaca dalam <1 detik.
- **Gerak hanya untuk memberi umpan balik.** Tidak ada animasi dekoratif.

---

## 2. Referensi

| Referensi | Yang diambil |
|---|---|
| [Internshala — Job application tracker](https://dribbble.com/shots/27921716-Internshala-Job-application-tracker) | Baris statistik di atas, chip status berwarna, kartu lamaran dengan logo perusahaan |
| [Trackly — Job Application Tracker](https://dribbble.com/shots/27584947-Trackly-Job-Application-Tracker) | Toolbar pencarian + filter, hirarki tipografi yang tenang, kartu bersudut lembut |
| `D:\Restolink` (proyek lokal) | Ritme dokumen: nomor section mono, header kartu ber-divider, label mesin, tabel padat |

**Catatan:** kedua tautan Dribbble tidak dapat diambil otomatis (Dribbble memblokir fetch). Yang di atas adalah pola umum kedua shot tersebut. Restolink dipakai sebagai bukti struktur, bukan template: tidak ada merek, teks, atau layout-nya yang disalin.

**Yang TIDAK diambil:** hero scrollytelling, mega-menu dropdown, maskot, ilustrasi 3D, dan gradien dekoratif.

---

## 3. Arah Visual

**Monokrom presisi, satu warna bermakna.**

Alasan: aplikasi ini dipakai untuk memindai status, bukan untuk dipamerkan. Kalau tombol, link, fokus, dan chip semuanya berwarna, tidak ada lagi yang menonjol. Jadi permukaan dibuat netral (stone), aksi utama memakai ink hampir hitam, dan warna sepenuhnya diserahkan ke empat status lamaran.

Konsekuensi yang disengaja:
- Tidak ada gradien, glow, atau bayangan kartu.
- Sudut rapat (6/8/10px) supaya terasa seperti alat, bukan halaman marketing.
- Label mesin (mono, uppercase, tracking 0.08em) untuk nomor section, metadata, dan status.

Tema gelap **ditunda** sampai token stabil. Struktur token sudah siap (semua warna lewat variabel).

---

## 4. Design Tokens

Didefinisikan di `client/src/index.css` sebagai CSS variables + `@theme` Tailwind v4.

### 4.1 Warna — Permukaan & Teks

| Token (`@theme`) | Nilai | Dipakai untuk |
|---|---|---|
| `--color-canvas` | `#FAFAF9` | Latar halaman |
| `--color-surface` | `#FFFFFF` | Kartu, modal, input |
| `--color-sunken` | `#F5F5F4` | Header tabel, hover baris, skeleton, avatar |
| `--color-line` | `#E7E5E4` | Garis default |
| `--color-line-strong` | `#D6D3D1` | Border input, kartu interaktif |
| `--color-ink` | `#0C0A09` | Judul, angka |
| `--color-ink-secondary` | `#44403C` | Body, label form |
| `--color-ink-muted` | `#6C6560` | Placeholder, metadata, tanggal |

### 4.2 Warna — Aksi & Merek

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--color-action` | `#161412` | Tombol primer, fokus ring, teks link |
| `--color-action-hover` | `#292524` | Hover tombol primer |
| `--color-action-subtle` | `#F5F5F4` | Latar chip aktif / nav aktif |
| `--color-action-ink` | `#FAFAF9` | Teks di atas `--color-action` |
| `--color-brand` | `#0F766E` | Titik logo, seri utama grafik, dan bar progres baca 2px — **hanya** itu |

Tidak ada token aksen berwarna untuk tombol. Warna di luar status dan merek dilarang masuk ke komponen.

### 4.3 Warna — Status

Setiap status = `bg` + `text` + `dot`. Kontras teks ≥ 4.5:1 terhadap `bg`.

| Status | Label | bg | text | dot |
|---|---|---|---|---|
| `APPLIED` | Applied | `#EFF6FF` | `#1E40AF` | `#2563EB` |
| `INTERVIEW` | Interview | `#FFFBEB` | `#92400E` | `#D97706` |
| `OFFER` | Offer | `#ECFDF5` | `#065F46` | `#059669` |
| `REJECTED` | Rejected | `#FFF1F2` | `#9F1239` | `#E11D48` |

Status tidak pernah dibedakan **hanya** lewat warna — selalu ada label teks. Avatar perusahaan memakai `--color-sunken` netral dan **tidak boleh** meminjam palet status.

### 4.4 Tipografi

Keluarga: Inter Variable untuk UI.
Mono: `ui-monospace, "SF Mono", "Cascadia Mono", "Roboto Mono", Consolas, monospace` — tanpa dependency font tambahan.

| Peran | Token | Size / Line-height | Weight | Tracking |
|---|---|---|---|---|
| Display (hero) | `text-display` | 44 / 46 | 600 | -0.035em |
| Metrik | `text-metric` | 34 / 38 | 600 | -0.03em |
| H1 halaman | — | 24–26 / 32 | 600 | -0.02em |
| H2 section | — | 24 / 32 | 600 | -0.02em |
| Body | — | 14–15 / 22 | 400 | 0 |
| Small (label, meta) | — | 13 / 18 | 500 | 0 |
| Micro (tanggal, hint) | — | 12 / 16 | 400 | 0 |
| **Label mesin** | `.mono-label` | 11 / 16 | 500 mono | 0.08em, uppercase |

`.mono-label` dipakai untuk nomor section, status pill, metadata tabel, dan footer. Angka metrik selalu `font-variant-numeric: tabular-nums` (`.tabular`).

### 4.5 Spasi

Skala 4px: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`.

| Konteks | Nilai |
|---|---|
| Padding kartu | 20 (24 di panel besar) |
| Gap grid kartu | 16 |
| Jarak antar-section | 32–48 |
| Padding halaman (mobile / desktop) | 16 / 24 |
| Padding modal | 24 |

### 4.6 Radius

| Elemen | Token | Nilai |
|---|---|---|
| Input, tombol, chip, status pill | `--radius-control` | 6 |
| Kartu | `--radius-card` | 8 |
| Panel, modal | `--radius-panel` | 10 |

Tidak ada `rounded-full` kecuali titik status 6px.

### 4.7 Elevasi

| Token | Nilai | Dipakai |
|---|---|---|
| `--shadow-pop` | `0 8px 20px rgb(12 10 9 / .12)` | Toast |
| `--shadow-overlay` | `0 24px 48px rgb(12 10 9 / .16)` | Dialog |

**Kartu tidak punya shadow.** Pemisah = `--color-line`; hover = `--color-line-strong`.

### 4.8 Gerak

Gerak hanya boleh menjelaskan tiga hal: **dari mana sesuatu datang**, **perubahan state di tempat**, dan **bahwa sesuatu sudah pergi**. Kalau tidak bisa disebut salah satu dari itu, jangan dianimasikan.

Satu skala dipakai di seluruh aplikasi, didefinisikan sebagai token di `client/src/index.css`:

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Satu-satunya kurva; tidak ada easing lain |
| `--duration-fast` | `120ms` | Hover/fokus, aksi kartu, status pill, kartu keluar |
| `--duration-base` | `180ms` | Toast masuk, dialog |
| `--duration-enter` | `200ms` | Kartu masuk, hero landing, indikator nav |
| `--duration-exit` | `140ms` | Toast keluar — selalu lebih cepat dari masuk |
| `--duration-filter` | `100ms` | Fade grid saat chip filter berubah |
| `--duration-swap` | `150ms` | Skeleton → konten |
| `--duration-draw` | `600ms` | Garis grafik, sekali saat mount |
| `--duration-grow` | `400ms` | Bar grafik, stagger 30ms, sekali saat mount |

Dua transisi arah juga memakai skala ini: panel nav mobile masuk/keluar 180ms dari atas, dan panel auth masuk 200ms dari sisi tujuan (`Daftar` dari kanan, `Masuk` dari kiri). Keduanya hanya memakai opacity + transform dan mematuhi `prefers-reduced-motion`.

Aturan properti: hanya `opacity`, `transform`, dan `stroke-dashoffset`. Tidak ada `width`, `height`, `margin`, `padding`, `top`, atau `left`. Focus ring tidak dianimasikan — outline harus muncul instan. Satu pengecualian terdokumentasi: tinggi `::details-content` pada FAQ (§7), karena panel yang membuka memang harus mengambil ruang — isinya tidak ada yang bergerak selain pengungkapannya sendiri.

Lapisan halaman punya empat gerak tambahan, semuanya sekali jalan dan tidak bergantung pada frame:

| Kelas | Pemicu | Bentuk |
|---|---|---|
| `.cover-enter` | mount sampul | `opacity` + `translateY(8px)`; `--i` adalah langkah 40ms sehingga enam blok selesai ≤ 200ms |
| `.route-enter` | `pathname` berubah | `opacity` + `translateY(4px)`, 200ms; hanya konten, bukan rail |
| `.reveal` | tepi atas elemen mencapai 88% viewport | `opacity` + `translateY(12px)`, sekali per elemen |
| bar progres header | `scrollY` | `scaleX` tanpa transisi; nilainya sudah kontinu |

`.cover-enter` masuk dari bawah karena sampul adalah halaman; kartu masuk dari atas karena ia ditambahkan ke daftar. `.reveal` sengaja **tidak** memakai `IntersectionObserver` maupun `animation-timeline: view()`: observer bisa berhenti mengirim callback setelah yang pertama, dan timeline mengikat opacity ke posisi scroll sehingga section yang lebih tinggi dari viewport tertinggal pudar saat pembaca berhenti di dalamnya. Pembacaan `getBoundingClientRect` pada scroll adalah fungsi murni dari posisi dan melepas listener setelah satu kali kena. Aturan sembunyinya di-scope ke `.js-reveal` yang dipasang sebelum paint, jadi halaman tanpa JS tetap menampilkan seluruh section.

`scroll-behavior: smooth` untuk lompatan anchor hanya aktif di `prefers-reduced-motion: no-preference`.

`@media (prefers-reduced-motion: reduce)` di base layer adalah satu-satunya saklar gerak: ia memaksa durasi, delay, dan transisi ke nol. Semua keyframe ditulis sehingga frame akhir adalah state terlihat, jadi reduced motion tidak pernah meninggalkan elemen invisible — kelas masuk tidak butuh daftar pengecualian sendiri. Satu-satunya override eksplisit adalah `.chart-line`, karena style dasarnya memarkir `stroke-dashoffset` di 1 sampai animasinya jalan; di bawah reduced motion garis itu ditampilkan selesai. `.reveal` juga dipaksa terlihat penuh, bukan sekadar dipercepat.

**Ditolak:** count-up angka metrik, parallax, marquee, animasi reorder list, `transition-all`, animasi tinggi panel, spring/bounce, dan apa pun yang jalan ulang tiap keystroke di kolom cari.

---

## 5. Layout

### 5.1 App Shell

Ada dua kerangka, bukan tiga.

**Publik** (`/`, `/login`, `/register`) — header sticky 64px yang border-nya baru muncul setelah halaman digulir. Di bawah `md` tautan masuk ke panel disclosure, bukan disembunyikan tanpa jejak.

**Aplikasi** (`/app`, `/app/dashboard`) — rail 240px di `md` ke atas, bottom tabs di bawahnya:

```
┌──────────┬────────────────────────────────┐
│ [logo]   │  H1 halaman        [+ Tambah]  │
│──────────├────────────────────────────────┤
│ MENU     │  ┌────┬────┬────┬────┐          │
│ │Lamaran │  │ 12 │  3 │  1 │  3 │  ← strip │
│  Dashboard│  └────┴────┴────┴────┘          │
│          │  [cari] [chip][chip][chip]       │
│          │  ┌──────┐┌──────┐┌──────┐        │
│ [D] user │  └──────┘└──────┘└──────┘        │
└──────────┴────────────────────────────────┘
```

- Rail memakai label mono `MENU`; item aktif ditandai batang kiri 2px + `--color-action-subtle` + teks `--color-ink`. Item rail dinomori mono `01`/`02` di sisi kanan (`aria-hidden`) mengikuti penomoran dokumen di landing; bottom tabs mobile tidak memakai nomor.
- Blok akun di dasar rail: tile inisial netral, username, tombol keluar ikon-only.
- Konten maksimal 1120px, padding 24.
- Bottom tabs mobile memakai indikator batang atas 2px, bukan blok penuh, dan menghormati `safe-area-inset-bottom`.
- Skip link "Langsung ke konten" muncul saat fokus; `<main id="konten" tabindex="-1">` menerima fokusnya.
- **Tanpa shadow** di rail/header: hanya border 1px.

### 5.2 Landing

Landing adalah halaman 0 dari dokumen yang sama dengan aplikasi: grid 12 kolom, hairline, mono, dan satu panel produk yang jujur. Tidak ada grid tiga kartu fitur, gradient, ilustrasi, trust badge, atau CTA kedua di footer.

1. **Hero (sampul, `00`)** — baris meta mono selebar 12 kolom (`00 / Pelacak lamaran` di kiri, sisi kanan dibiarkan kosong) dengan hairline di bawahnya. Kiri (kolom 5 di `lg`): `h1` maksimal 26ch dengan `text-wrap: balance`, paragraf 52ch, satu CTA primer, lalu tautan teks `Lihat cara kerja` — bukan tombol kedua. Kanan (kolom 7): label `FIG. 01` + `Dashboard` dan `DashboardSpecimen` — mini-dashboard yang disusun dari komponen aplikasi asli (`MetricStrip`, `Sparkline`, `StatusFunnel`, tiga baris terbaru), bukan mockup karangan. Dipisah garis vertikal 1px di `lg`; di mobile specimen tampil full-width setelah baris spesifikasi.
2. **Baris spesifikasi** di bawah CTA: `Satu baris per lamaran · empat status · angka dihitung sendiri`. Fakta produk, bukan klaim pemasaran.
3. `#fitur` (`01`) — `StatusFeatureRow`: empat sel ber-hairline untuk empat status beserta makna, jumlah, dan persentasenya, latar canvas.
4. `#cara-kerja` (`02`) — tiga langkah dalam satu baris ber-divider, latar surface.
5. `#faq` (`03`) — `FaqSection`: empat pertanyaan jujur memakai `<details>` native, latar canvas.
6. **Penutup** — band gelap (§6.9) yang memuat CTA terakhir sekaligus footer. Tidak ada band CTA terang terpisah lagi.

Spesimen hero memakai satu dataset contoh (`specimen.ts`) yang diturunkan lewat statistik dashboard asli (`computeDashboardStats`), jadi KPI, bucket mingguan, sebaran, dan tanggal baris tidak pernah saling bertabrakan. Seluruh specimen `aria-hidden` dan non-interaktif — tidak ada input, tombol, atau chrome interaktif palsu di dalamnya; caption jujurnya "Contoh tampilan dashboard". Di viewport pendek specimen dipadatkan (kompaksi terukur: figure ±589px, bawahnya di 760px pada viewport 768px) lewat varian `compact` di `MetricStrip` dan chart yang di-stretch ke lebar penuh di `Sparkline` — kedua prop opsional itu tidak mengubah tampilan dashboard asli.

Enam blok sampul masuk berurutan lewat `.cover-enter` dengan `--i` 0–5: baris meta, `h1`, paragraf, CTA, baris spesifikasi, lalu figure. Urutannya urutan baca, bukan urutan kolom. Section di bawah fold (`#fitur`, `#cara-kerja`, `#faq`) memakai `.reveal`; isinya tidak dianimasikan satu per satu supaya geraknya tetap kalem. Header menampilkan bar progres 2px dan menandai section yang sedang dibaca (`aria-current="location"`, garis bawah `scale`) — posisi baca, bukan dekorasi.

Nomor section memakai mono dan urut: hero `00`, lalu `01`, `02`, dan `03`. Jangan memberi hero nomor `01` karena section pertama juga `01`.

### 5.3 Auth

Dua kolom dari `lg` ke atas, satu kolom di bawahnya:

1. **Form** (kiri) — maksimal 400px, tanpa kartu; tab masuk/daftar berupa underline dengan target 40px.
2. **Panel artwork** (kanan) — latar `--color-surface`, border kiri 1px. Isinya mono-label per mode (`devhunter / masuk` atau `/ daftar`), heading per mode, dan `AuthArtwork`: SVG kantor datar yang digambar tangan dengan token produk (login: meja dengan laptop berk-checklist selesai, lampu, dan papan dot status; register: formulir dengan pensil dan kalender bertarget). Di bawahnya legenda empat status. Seluruh panel `aria-hidden` — dekorasi murni, semua kontrol nyata tetap di kolom form.

Di mobile panel kanan hilang total; form tampil sendirian dan legenda status 11px di bawahnya tetap ada sebagai konteks. Tidak ada foto, ilustrasi generik, atau testimoni.

### 5.4 Grid Responsif

| Breakpoint | Metric strip | Kartu | Dashboard |
|---|---|---|---|
| < 640 | 2 kolom | 1 kolom | 1 kolom |
| 640–1023 | 4 kolom | 1 kolom | 1 kolom |
| 1024–1279 | 4 kolom | 2 kolom | grafik 7/5 |
| ≥ 1280 | 4 kolom | 3 kolom | grafik 7/5 |

Kartu tidak dipaksa dua kolom di tablet: dengan rail 240px, layar 768px hanya menyisakan ~250px per kartu, cukup untuk memotong judul dan menghilangkan nama perusahaan.

### 5.5 Z-index

| Lapisan | Nilai |
|---|---|
| Header mobile aplikasi | 10 |
| Header publik, bottom tabs | 20 |
| Dropdown/popover | 20 |
| Modal (`<dialog>`) | native |
| Toast | 50 |

---

## 6. Komponen

### 6.1 `MetricStrip`
- Satu panel `--color-surface`, border `--color-line`, radius 10; sel dipisah garis 1px (teknik `gap-px` di atas latar `--color-line`), bukan empat kartu terpisah.
- Label pakai `.mono-label` warna `--color-ink-muted`.
- Angka `text-metric` (34/38, 600) + `.tabular`. Warna: Total `--color-ink`; Interview/Offer/Rejected memakai `--color-interview` / `--color-offer` / `--color-rejected`.
- `hint` opsional 12px `--color-ink-muted` — dipakai di "Tingkat respons" (`7 dari 12 dibalas`).
- 2 kolom di mobile, 4 kolom dari `sm`. Padding sel 16/20.
- Varian `compact` (padding 12/16, angka 24px) hanya untuk specimen landing; dashboard dan halaman Lamaran memakai ukuran default.
- Tanpa ikon, tanpa grafik di dalam strip.

### 6.2 `Toolbar`
- Header halaman Lamaran hanya judul + satu baris konteks + CTA "Tambah lamaran". Hitungan tidak diulang di header — `MetricStrip` tepat di bawahnya sudah menanggung angka yang sama.
- **Search**: input dengan ikon kaca pembesar 16px, tinggi 40, radius 6. Placeholder: "Cari perusahaan atau posisi…". Filter lokal instan. Shortcut `/` memfokuskan field ini (diabaikan saat mengetik di field lain, ada modifier, atau dialog terbuka); hint `kbd` `/` tampil di kanan field saat kosong pada pointer fine.
- **Ekspor CSV**: tombol sekunder di header halaman mengekspor baris yang sedang terlihat (hasil filter + sort) sebagai CSV RFC4180 ber-BOM. Nonaktif saat tidak ada baris terlihat.
- **Filter**: segmented chips, bukan `<select>`. `(Semua) (Applied) (Interview) (Offer) (Rejected)`.
  - Chip aktif: bg `--color-action-subtle`, border `--color-action`, teks `--color-ink`, label semibold.
  - Chip idle: `--color-surface`, `--color-ink-secondary`, border `--color-line-strong`.
  - Setiap chip menampilkan jumlah dengan angka tabular: `Applied 12`.
- Baris chip membungkus (`flex-wrap`) di layar sempit; tidak ada status yang disembunyikan di balik scroll horizontal.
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
- Avatar: kotak 36px radius 6, inisial nama perusahaan (melewati awalan badan hukum seperti `PT`, `CV`, `UD`, `Inc` jika masih diikuti nama), **selalu** `--color-sunken` netral. Warna status tidak boleh dipakai di sini.
- Role: 15px/600, clamp maksimal 2 baris.
- Company + tanggal: 13px `--color-ink-muted`. Nama perusahaan truncate, tanggal `shrink-0 whitespace-nowrap` supaya tidak melipat dua baris.
- Status pill: 11px mono uppercase, dot 6px, radius 6 (`StatusBadge` 24px untuk display, `StatusPillSelect` 40px mobile / 32px desktop untuk kontrol ubah status).
- Notes: 13px, `line-clamp-2`, hanya render kalau ada.
- Aksi: tombol `Edit` dan `Hapus` (`h-10 w-10`) selalu tampil tenang di kanan atas (`--color-ink-muted`, menguat saat hover/fokus; `Trash2` → `--color-rejected`). Tidak disembunyikan di `opacity: 0` agar fungsi kartu tetap terlihat.
- Seluruh kartu bisa diklik untuk buka detail — **ditunda** sampai ada halaman detail.

### 6.4 `ApplicationForm` (modal)
- Pakai elemen native `<dialog>` + `showModal()`. Dapat gratis: Esc, focus trap, `::backdrop`, `aria-modal`.
- Lebar 480px, radius 10, padding 24, `--shadow-overlay`.
- Eyebrow `.mono-label` "formulir" di atas judul, sebagai pembeda dari isi field.
- Field: Perusahaan\*, Posisi\*, Status (select), Link lowongan, Catatan (textarea 3 baris).
- Label di atas input, 13px/500 `--color-ink-secondary`. Wajib ditandai `*` + `aria-required`.
- Tinggi input 40, radius 6, border `--color-line-strong`; fokus: outline 2px `--color-action` dengan offset 2px.
- Error validasi: teks 12px `--color-rejected` di bawah field, `aria-describedby`, `aria-invalid="true"`. Submit yang gagal memindahkan fokus ke field invalid pertama setelah error ter-render.
- Baris pratinjau hidup tepat di bawah header: avatar inisial perusahaan + peran + perusahaan + `StatusBadge` dari isian saat ini, mengikuti ketikan dan pilihan status (badge cross-fade memakai animasi status bawaannya). Baris ini `aria-hidden` — ia cermin visual dari field asli, bukan kontrol kedua.
- Dialog dibatasi `max-h: calc(100dvh - 2rem)` dan bisa di-scroll; footer aksi menempel (`sticky bottom-0`, latar `--color-surface`) supaya Simpan/Batal selalu terjangkau di layar pendek.
- Footer aksi dipisah garis 1px dari field terakhir: primer "Simpan" (full width), sekunder "Batal". Saat submit: label → "Menyimpan…", tombol disabled.

### 6.5 `Toast`
- Posisi: kanan bawah (`bottom: 24; right: 24`), di mobile naik ke `bottom: 80` agar tidak menutup bottom nav. Stack vertikal gap 8.
- Lebar maks 360, radius 8, padding 12 16, `--shadow-pop`, border kiri 3px (hijau/merah).
- Isi: ikon + pesan 13px. Auto-dismiss 5 detik; hitungan berhenti saat toast di-hover atau menerima fokus, lalu lanjut dengan sisa waktu. Toast masuk naik 8px + fade 180ms, keluar fade + scale 0.98 selama 140ms. Klik untuk tutup.
- Varian: `success` (Offer green), `error` (Rejected red).
- `role="status"` + `aria-live="polite"`.

### 6.6 `EmptyState`
- Panel border putus-putus, mark 40px `--color-line-strong` (dekoratif), label mono, judul 16px/600, satu kalimat 14px `--color-ink-secondary`, lalu CTA.
- Dua varian: belum ada data (CTA "Tambah lamaran pertama") vs filter tidak cocok (tombol "Reset filter").
- Wadah memakai `role` bawaan dari struktur judul + paragraf; tidak perlu `role="status"` karena bukan hasil aksi asinkron.

### 6.7 `Skeleton`
- Metric strip: satu blok setinggi 104px, bukan empat kotak.
- Kartu: tinggi dan susunan sama dengan kartu asli, termasuk radius pill 6.
- Panel grafik: 264px. Latar `--color-sunken`, `animate-pulse`.
- Toolbar tidak dirender selama load supaya chip tidak menampilkan angka nol palsu.

### 6.8 Tombol

| Varian | bg | text | border | Hover |
|---|---|---|---|---|
| Primer | `--color-action` | `--color-action-ink` | – | `--color-action-hover` |
| Sekunder | `--color-surface` | `--color-ink` | `--color-line-strong` | border `--color-ink-muted`, bg `--color-sunken` |
| Ghost/ikon | transparan | `--color-ink-secondary` | – | bg `--color-sunken`, teks ink |
| Danger (ikon) | transparan | `--color-ink-muted` | – | bg `--color-rejected-surface`, teks `--color-rejected` |

Tinggi: 40 untuk default maupun small — small hanya mengecilkan padding horizontal dan teks ke 13px, bukan target sentuhnya. Radius 6. Padding horizontal default 16. Tidak ada varian berwarna selain danger.
Disabled: opacity 50%, `cursor: not-allowed`.

### 6.9 `SiteFooter`

Footer landing adalah satu band gelap penutup (`--color-action`) yang memuat CTA terakhir dan navigasi kaki sekaligus. Bentuk sebelumnya — status bar terang satu baris — terbukti terbaca belum selesai, jadi bagian ini menggantikannya, bukan menambalnya.

- Lapis CTA: heading `Rapikan catatan lamaranmu sekarang.` di kiri, satu tombol terang (`bg-canvas`, teks `--color-ink`) di kanan. Tombol primer `--color-action` tidak boleh dipakai di sini: ia akan hilang di atas latarnya sendiri. Label dan tujuan mengikuti status auth (`Buat akun gratis` → `/register`, `Buka dashboard` → `/app`).
- Lapis kolom: brand (`LogoMark` 28px + wordmark 18px bold, satu paragraf posisi maksimal 34ch), **Produk** (`#fitur`, `#cara-kerja`, `#faq`), dan **Akun** (`Dashboard`, atau `Masuk`/`Daftar`). Hanya tautan yang benar-benar ada — tidak ada kolom sosial, kontak, atau placeholder, dan tidak ada strip fakta.
- Baris legal: `© {tahun berjalan} DevHunter` di kiri, anchor `Kembali ke atas ↑` ke `#atas` di kanan, mono 11px. Tahun dibaca sekali saat modul dimuat, bukan di dalam render. `#atas` dipasang pada wrapper halaman Landing.
- Teks di atas gelap memakai `--color-action-ink` dengan opasitas: penuh untuk heading dan hover, `/75` untuk tautan kolom dan kembali-ke-atas, `/70` untuk paragraf, `/60` untuk judul kolom dan baris legal — terukur 6.85–10.09:1, semuanya ≥4.5:1. Pemisah lapis adalah hairline `border-canvas/15`.
- Fokus: `.site-footer-dark :focus-visible` menimpa warna ring global ke `--color-action-ink`; tanpa itu ring `--color-action` tidak terlihat di atas bandnya sendiri.
- Semua tautan dan tombol minimal 40px (`min-h-10`, CTA `h-10`); hover/fokus memakai `.transition-ui`. Tidak ada gradient, shadow, atau ikon dekoratif baru.

---

## 7. State & Interaksi

| Aksi | Sukses | Gagal |
|---|---|---|
| Tambah lamaran | Modal tutup, kartu muncul di atas, toast "Lamaran ditambahkan" | Modal tetap terbuka, error di field / banner, tombol aktif lagi |
| Ubah status | Pill langsung berubah (optimistic), toast "Status → Interview" | Pill balik ke nilai lama, toast error |
| Hapus | Konfirmasi → kartu hilang, toast "Lamaran dihapus" | Kartu tetap, toast error |
| Muat awal | Skeleton strip + panel/kartu; toolbar tidak dirender | Banner error + tombol "Coba lagi" |

**Aturan:** setiap aksi yang mengubah data **wajib** punya umpan balik terlihat. Tidak ada kegagalan senyap.

Gerak yang dipakai di sini bersifat fungsional: kartu baru masuk dari atas 6px saat ditambah, kartu yang dihapus memudar 120ms sebelum barisnya hilang, dot dan label status cross-fade di tempat sementara salinan visualnya `aria-hidden` dan `<select>` native yang tak kasat mata menyampaikan nilai serta membungkus fokusnya ke ring pill, chip filter hanya memfade grid (urutan tidak beranimasi), dan skeleton cross-fade ke konten saat data selesai dimuat. Dialog memakai `@starting-style` + `transition-behavior: allow-discrete`, jadi browser tanpa dukungan tetap menampilkan dialog secara instan. Indikator rail dan bottom tab scalable dari sisi kiri, tidak berpindah posisi. Lapisan halaman menyusul di bawahnya (§4.8), bukan menggantikannya.

| Gerak | Pemicu | Durasi | Properti |
|---|---|---|---|
| Kartu masuk | kartu baru muncul | 200ms | `opacity`, `translateY(-6px)` |
| Kartu keluar | setelah konfirmasi | 120ms | `opacity` |
| Dot + label status | status berubah | 120ms | `opacity` |
| Grid filter | chip berubah | 100ms | `opacity` |
| Skeleton → konten | data selesai dimuat | 150ms | `opacity` |
| Dialog | buka/tutup | 180ms | `opacity`, `transform`, `allow-discrete` |
| Panel nav mobile | buka/tutup | 180ms | `opacity`, `transform`, `allow-discrete` |
| Indikator rail/tab/section | `aria-current` berubah | 200ms | `scale` |
| Sampul landing | mount | 200ms, langkah 40ms | `opacity`, `translateY(8px)` |
| Section landing | masuk fold, sekali | 200ms | `opacity`, `translateY(12px)` |
| Ganti route aplikasi | `pathname` berubah | 200ms | `opacity`, `translateY(4px)` |
| Panel FAQ | summary diklik | 200ms | tinggi `::details-content` (+ `content-visibility` discrete) |

FAQ memakai `::details-content` dengan `interpolate-size: allow-keywords` — murni progressive enhancement: engine tanpa dukungan menampilkan buka/tutup instan seperti `<details>` biasa. Di reduced motion transisinya dimatikan eksplisit karena aturan global tidak menjangkau pseudo-element.

Hover di landing memakai satu pola di semua komponen: border/background menguat (wash `sunken`) dan ikon bergeser 2px searah tujuan (`translate`) — termasuk penanda nav yang naik ke `scale .4` saat hover sebelum section-nya aktif penuh. Tidak ada lift atau shadow baru pada sel landing; kartu aplikasi tetap tanpa shadow seperti §4.7.

Target sentuh minimal 40px untuk kontrol yang dipakai dengan sentuh: chip filter `h-10`, tombol menu dan tombol aksi ikon `h-10 w-10`, tombol small `h-10`, tombol tutup toast `h-10 w-10`, tautan header dan logo `min-h-10`, tautan footer `py-2.5`. Pengecualiannya hanya kontrol desktop padat berpointer fine — pill status `sm:h-8` (32px) dan tombol toggle tampilan di toolbar (32px di dalam wadah 40px) — yang tetap di atas lantai WCAG 2.5.8 sebesar 24px. Toast dirender lewat portal ke `document.body` supaya `transform` pada ancestor tidak menjebak elemen `position: fixed`; animasi masuk memakai fill `backwards` agar frame awal berlaku selama delay tanpa menahan frame akhir setelah selesai.

**Konfirmasi hapus:** memakai komponen reusable `<ConfirmDialog>` berbasis `<dialog>`.

---

## 8. Aksesibilitas

- Kontras teks ≥ 4.5:1, teks besar ≥ 3:1.
- Focus ring: `outline: 2px solid var(--color-action); outline-offset: 2px` — jangan pernah `outline: none` tanpa pengganti.
- Tombol ikon wajib `aria-label` deskriptif ("Hapus Frontend Engineer di Gojek").
- Modal: `<dialog>` native → `aria-modal`, Esc, focus trap gratis.
- Toast: `role="status"`, `aria-live="polite"`.
- Status tidak pernah warna-saja.
- Target sentuh ≥ 40×40px, dengan pengecualian desktop padat yang terdokumentasi di §7.
- `prefers-reduced-motion` dihormati.
- Semua form field punya `<label>` terhubung (bukan placeholder sebagai label).
- Skip link "Langsung ke konten" di awal shell aplikasi; `<main>` menerima fokus.
- Tab order mengikuti urutan visual; artwork di rail auth seluruhnya `aria-hidden` karena dekoratif.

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
  <circle cx="12" cy="12" r="1.8" fill="#0F766E"/>
</svg>
```

Spesifikasi: `stroke-width: 2`, `stroke-linecap: square`, `fill: none` (kecuali titik). Sudut luar radius 3, panjang sisi 6. Titik `r=1.8` di `(12,12)`.

Varian mono: ganti `fill="#0F766E"` → `fill="currentColor"`.

Favicon: mark putih di atas kotak `#161412` radius 6, kanvas 32×32.

### 9.2 Wordmark
"DevHunter" — Inter 700, 18px, tracking -0.02em, warna `--text`.
Mark 28px + gap 10px + wordmark. Vertikal center.
Huruf "H" **tidak** diberi aksen — titik di mark sudah cukup jadi satu-satunya aksen. Dua aksen = berisik.

### 9.3 Deliverable
| File | Isi |
|---|---|
| `client/public/logos/logo.svg` | Mark 24×24, sudut `currentColor`, titik `#0F766E` |
| `client/public/logos/logo-mono.svg` | Versi semua `currentColor` (untuk favicon gelap / print) |
| `client/public/favicon.svg` | Mark putih di atas kotak `--color-action` radius 6, 32×32 |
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
- Empty state: mark versi besar 48px `--color-ink-muted`, tanpa wordmark.
- Loading: mark dengan `animate-pulse` — **jangan** spinner.

---

## 10. Yang Sengaja Tidak Dikerjakan

| Item | Alasan | Kapan ditambah |
|---|---|---|
| Dark mode | Token sudah siap, permintaan belum ada | Setelah token stabil & ada waktu |
| Kanban board | Butuh drag & drop + library | Kalau user minta pipeline visual |
| Notifikasi email | Butuh layanan email + template | Saat ada reset password |
| Ilustrasi kustom | Mahal, tidak menambah fungsi | Tidak perlu |
| Animasi dekoratif | Mengganggu pemindaian cepat | Tidak perlu; animasi fungsional tetap dipakai (lihat §4.8) |
| i18n | Semua pengguna berbahasa Indonesia | Kalau ada pengguna luar |
