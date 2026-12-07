# Product Requirements Document (PRD) — DevHunter

## 1. Ringkasan Eksekutif

**DevHunter** adalah aplikasi pelacak lamaran kerja dan magang pribadi untuk developer. Tujuannya sederhana: menggantikan spreadsheet berantakan dengan satu dashboard cepat untuk mencatat lamaran, memperbarui status proses rekrutmen, dan memantau progres harian.

### Persona Pengguna
- **Developer Job Seeker (Single User):** Mencatat lamaran yang dikirim ke berbagai perusahaan, memantau posisi yang masuk tahap interview/offer, mencari riwayat lamaran dengan cepat saat dihubungi rekruter, serta mencatat tautan lowongan dan catatan interview.

---

## 2. Alur Utama Pengguna

```text
Landing (/) ──▶ Login (/login) ──▶ Dashboard Lamaran (/app)
                                      ├── Tambah lamaran (Modal <dialog>)
                                      ├── Edit lamaran & tanggal lamar
                                      ├── Ubah status inline (Applied/Interview/Offer/Rejected)
                                      ├── Cari, filter chip status, & urutkan
                                      └── Hapus lamaran (ConfirmDialog)
```

---

## 3. Ruang Lingkup Fitur

### Sudah Tersedia
1. **Landing Page (`/`):** Penjelasan manfaat konkret, ilustrasi SVG "bidik", dan CTA ke dashboard.
2. **Single-User Session Auth (`/login`):** Password hash `scrypt`, cookie `httpOnly` (`dh_session`), route guard ke `/app`, dan tombol keluar di sidebar/header.
3. **AppShell & CRUD Lamaran (`/app`):** Sidebar desktop + bottom-nav mobile, tambah, edit penuh (termasuk hapus `link`/`notes` dan atur `appliedAt`), ubah status inline dengan optimistic update + rollback, dan hapus dengan `ConfirmDialog`.
4. **Dashboard Analitik (`/app/dashboard`):** Metrik total, tingkat respons, interview, offer, SVG `Sparkline` 8 minggu, SVG `StatusFunnel`, dan daftar 5 lamaran terbaru.
5. **Ringkasan & Eksplorasi:** 4 kartu metrik (`Total`, `Interview`, `Offer`, `Rejected`), pencarian real-time perusahaan/posisi, filter chip dengan jumlah per status, dan sort (`Terbaru`, `Terlama`, `Perusahaan A–Z`).
6. **Umpan Balik & Aksesibilitas:** Skeleton loading, toast auto-dismiss (`role="status"`), validasi inline per-field, serta proteksi skema URL `http(s)` terhadap XSS.

### Non-Goals (Sengaja Tidak Dibuat)
- Multi-user registration publik atau OAuth sosial.
- Kanban drag-and-drop board.
- Scraper lowongan kerja otomatis atau integrasi email/kalender.
- Dark mode (ditunda sampai fitur inti stabil; CSS tokens sudah siap).
