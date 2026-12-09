import { ArrowRight, BarChart3, ListChecks, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../components/applications/StatusBadge'
import { Navbar } from '../components/layout/Navbar'
import type { Status } from '../lib/api'
import { useAuth } from '../lib/auth'
import { avatarTone } from '../lib/avatar'
import { buttonClass } from '../lib/button'

const features = [
  {
    icon: ListChecks,
    title: 'Satu daftar rapi',
    body: 'Simpan perusahaan, posisi, tanggal lamar, dan tautan lowongan tanpa spreadsheet.',
  },
  {
    icon: Target,
    title: 'Status selalu jelas',
    body: 'Pantau jumlah lamaran yang masih menunggu, tahap interview, offer, atau ditolak.',
  },
  {
    icon: BarChart3,
    title: 'Ringkasan mingguan',
    body: 'Lihat tren lamaran 8 minggu terakhir dan tingkat respons dalam satu grafik.',
  },
]

const samplePipeline: {
  company: string
  role: string
  date: string
  status: Status
  highlighted?: boolean
}[] = [
  { company: 'Bibit', role: 'Frontend Intern', date: '29 Nov', status: 'APPLIED' },
  {
    company: 'Tokopedia',
    role: 'Backend Engineer',
    date: '03 Des',
    status: 'INTERVIEW',
    highlighted: true,
  },
  { company: 'Xendit', role: 'Fullstack Engineer', date: '06 Des', status: 'OFFER' },
]

function HeroPreview() {
  return (
    <div aria-hidden="true" className="relative w-full max-w-[420px] p-3">
      {/* Viewfinder corners matching the "bidik" brand mark */}
      <span className="pointer-events-none absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-line-strong" />
      <span className="pointer-events-none absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-line-strong" />
      <span className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-line-strong" />
      <span className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-line-strong" />

      <div className="space-y-3">
        {samplePipeline.map((item) => (
          <div
            key={item.company}
            className={`flex items-center justify-between gap-3 rounded-[var(--radius-card)] border bg-surface px-4 py-3.5 shadow-[var(--shadow-card)] ${
              item.highlighted
                ? 'scale-[1.03] border-accent shadow-[var(--shadow-raised)]'
                : 'border-line'
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-xs font-semibold ${avatarTone(item.company)}`}
              >
                {item.company.charAt(0)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{item.role}</p>
                <p className="truncate text-xs text-ink-muted">
                  {item.company} · {item.date}
                </p>
              </div>
            </div>
            <StatusBadge status={item.status} className="py-0.5" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function Landing() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar />

      <main>
        <section className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-accent">
              Pelacak lamaran developer
            </p>
            <h1 className="mt-4 max-w-[18ch] text-4xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
              Berhenti menebak lamaran mana yang masih hidup.
            </h1>
            <p className="mt-4 max-w-[50ch] text-base leading-relaxed text-ink-secondary">
              Catat posisi, perbarui status interview, dan pantau progres lamaranmu di satu tempat.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {user ? (
                <Link to="/app" className={buttonClass('primary')}>
                  Buka dashboard
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link to="/register" className={buttonClass('primary')}>
                    Mulai gratis
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link to="/login" className={buttonClass('secondary')}>
                    Masuk
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <HeroPreview />
          </div>
        </section>

        <section
          id="fitur"
          aria-labelledby="fitur-heading"
          className="scroll-mt-16 border-y border-line bg-surface"
        >
          <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16">
            <h2 id="fitur-heading" className="text-2xl font-semibold tracking-[-0.02em]">
              Fokus ke hal yang benar-benar dipakai
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, body }) => (
                <li
                  key={title}
                  className="rounded-[var(--radius-panel)] border border-line bg-canvas p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-accent-subtle text-accent-ink">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[var(--radius-panel)] border border-line bg-surface p-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.02em]">
                Rapikan catatan lamaranmu sekarang.
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Cukup isi perusahaan dan posisi untuk memulai.
              </p>
            </div>
            <Link to={user ? '/app' : '/register'} className={buttonClass('primary')}>
              {user ? 'Buka dashboard' : 'Buat akun gratis'}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-7 text-[13px] text-ink-muted sm:px-6">
          <p>DevHunter — pelacak lamaran kerja developer.</p>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/app" className="hover:text-ink">
                Buka dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="hover:text-ink">
                  Masuk
                </Link>
                <Link to="/register" className="hover:text-ink">
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
