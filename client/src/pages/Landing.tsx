import { Link } from 'react-router-dom'
import { BarChart3, ListChecks, Target } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { buttonClass } from '../lib/button'

const features = [
  {
    icon: ListChecks,
    title: 'Satu daftar, bukan tujuh tab',
    body: 'Catat perusahaan, posisi, tanggal lamar, dan tautan lowongan. Cari dan filter berdasarkan status tanpa membuka spreadsheet.',
  },
  {
    icon: Target,
    title: 'Tahu posisi kamu sekarang',
    body: 'Jumlah per status selalu terlihat: berapa yang menunggu, berapa yang lanjut interview, berapa yang berakhir offer atau ditolak.',
  },
  {
    icon: BarChart3,
    title: 'Lihat pola, bukan tebakan',
    body: 'Ringkasan lamaran per minggu dan tingkat respons membantu kamu menilai apakah strategi melamar perlu diubah.',
  },
]

export function Landing() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        actions={
          <Link to="/app" className={buttonClass('primary')}>
            Buka dashboard
          </Link>
        }
      />

      <main>
        <section className="mx-auto max-w-[1200px] px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-accent">
            Pelacak lamaran kerja developer
          </p>
          <h1 className="mt-4 max-w-[22ch] text-4xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
            Berhenti menebak lamaran mana yang masih hidup.
          </h1>
          <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-ink-secondary">
            DevHunter mencatat setiap lamaran dan magang yang kamu kirim, lengkap dengan
            statusnya. Saat rekruter menelepon, kamu tidak perlu menggali riwayat chat untuk
            tahu kamu melamar posisi apa.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/app" className={buttonClass('primary')}>
              Mulai catat lamaran
            </Link>
            <a href="#fitur" className={buttonClass('secondary')}>
              Lihat fiturnya
            </a>
          </div>
        </section>

        <section
          id="fitur"
          aria-labelledby="fitur-heading"
          className="border-y border-line bg-surface"
        >
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
            <h2 id="fitur-heading" className="text-2xl font-semibold tracking-[-0.02em]">
              Tiga hal yang benar-benar dipakai
            </h2>
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-ink-secondary">
              Bukan platform rekrutmen, bukan media sosial. Hanya catatan lamaran yang rapi.
            </p>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, body }) => (
                <li
                  key={title}
                  className="rounded-[var(--radius-panel)] border border-line bg-canvas p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-accent-subtle text-accent-ink">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[var(--radius-panel)] border border-line bg-surface p-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.02em]">
                Lamaran pertama bisa dicatat dalam satu menit.
              </h2>
              <p className="mt-2 text-sm text-ink-secondary">
                Isi perusahaan dan posisi. Sisanya opsional.
              </p>
            </div>
            <Link to="/app" className={buttonClass('primary')}>
              Buka dashboard
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-8 text-[13px] text-ink-muted sm:px-6">
          <p>DevHunter — pelacak lamaran kerja pribadi.</p>
          <p>React, Express, PostgreSQL.</p>
        </div>
      </footer>
    </div>
  )
}
