# Product Requirements Document (PRD) — DevHunter

## 1. Ringkasan Eksekutif

**DevHunter** adalah aplikasi pelacak lamaran kerja dan magang untuk developer. Tujuannya sederhana: menggantikan spreadsheet berantakan dengan satu workspace cepat untuk mencatat lamaran, memperbarui status proses rekrutmen, dan memantau progres.

### Persona Pengguna
- **Developer Job Seeker:** Mendaftar akun pribadi, mencatat lamaran yang dikirim ke berbagai perusahaan, memantau posisi yang masuk tahap interview/offer, mencari riwayat lamaran dengan cepat saat dihubungi rekruter, serta mencatat tautan lowongan dan catatan interview (tiap akun terisolasi lewat `userId`).

---

## 2. Alur Utama Pengguna

```text
Landing (/) ──▶ Register (/register) / Login (/login) ──▶ Workspace Lamaran (/app)
                                                             ├── Tambah lamaran (Modal <dialog>)
                                                             ├── Edit lamaran & tanggal lamar
                                                             ├── Ubah status inline (Applied/Interview/Offer/Rejected)
                                                             ├── Mode Kartu atau Tabel Kompak
                                                             ├── Cari, filter tab status, & urutkan
                                                             └── Hapus lamaran (ConfirmDialog)
```

---

## 3. Ruang Lingkup Fitur

### Sudah Tersedia
1. **Landing Page (`/`):** Headline ringkas, CTA daftar/masuk, pratinjau mini-workspace interaktif, dan strip 3 poin utama.
2. **Auth Multi-User (`/login` & `/register`):** Registrasi akun publik (`409` duplikat, auto-login `201`), password hash `scrypt`, cookie `httpOnly` (`dh_session`), isolasi data `Application.userId`, rate limit login/register, route guard ke `/app`, dan tombol keluar.
3. **AppShell & CRUD Lamaran (`/app`):** Sidebar desktop + bottom-nav mobile, toggle mode `[Kartu | Tabel]`, tambah, edit penuh (termasuk hapus `link`/`notes` dan atur `appliedAt`), ubah status inline lewat `StatusPillSelect`, dan hapus dengan `ConfirmDialog`.
4. **Dashboard Analitik (`/app/dashboard`):** Metrik total, tingkat respons, interview, offer, SVG `Sparkline` 8 minggu, SVG `StatusFunnel`, dan daftar 5 lamaran terbaru.
5. **Ringkasan & Eksplorasi:** Pita metrik 4 kolom, pencarian real-time perusahaan/posisi (pintasan `/`), filter chip status dengan jumlah per status, sort (`Terbaru`, `Terlama`, `Perusahaan A–Z`), dan ekspor baris terlihat ke CSV.
6. **Umpan Balik & Aksesibilitas:** Skeleton loading, toast auto-dismiss (`role="status"`), validasi inline per-field, serta proteksi skema URL `http(s)` terhadap XSS.

### Non-Goals (Sengaja Tidak Dibuat)
- OAuth sosial (Google/GitHub login) atau kolaborasi tim multi-admin.
- Kanban drag-and-drop board.
- Scraper lowongan kerja otomatis atau integrasi email/kalender.
- Dark mode (ditunda sampai fitur inti stabil; CSS tokens sudah siap).
