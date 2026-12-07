import { Link } from 'react-router-dom'
import { BarChart3, ListChecks, Target } from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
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

function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 360 280"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full max-w-[380px] text-ink"
    >
      {/* Viewfinder corners matching the "bidik" brand mark */}
      <path
        d="M28 16H14a8 8 0 0 0-8 8v14M332 16h14a8 8 0 0 1 8 8v14M28 264H14a8 8 0 0 1-8-8v-14M332 264h14a8 8 0 0 0 8-8v-14"
        stroke="var(--color-line-strong)"
        strokeWidth="2"
        strokeLinecap="square"
      />

      {/* Card 1: Applied */}
      <rect
        x="32"
        y="36"
        width="296"
        height="60"
        rx="12"
        fill="var(--color-surface)"
        stroke="var(--color-line)"
      />
      <rect x="48" y="52" width="28" height="28" rx="8" fill="var(--color-applied-surface)" />
      <rect x="88" y="54" width="112" height="10" rx="5" fill="var(--color-ink)" fillOpacity="0.85" />
      <rect x="88" y="70" width="76" height="7" rx="3.5" fill="var(--color-ink-muted)" />
      <rect x="242" y="55" width="70" height="22" rx="11" fill="var(--color-applied-surface)" />
      <circle cx="255" cy="66" r="3" fill="var(--color-applied-dot)" />
      <rect x="264" y="63" width="36" height="6" rx="3" fill="var(--color-applied)" />

      {/* Card 2: Interview (highlighted target) */}
      <rect
        x="24"
        y="108"
        width="312"
        height="66"
        rx="12"
        fill="var(--color-surface)"
        stroke="var(--color-accent)"
        strokeWidth="1.5"
      />
      <rect x="42" y="127" width="28" height="28" rx="8" fill="var(--color-accent-subtle)" />
      <circle cx="56" cy="141" r="4" fill="var(--color-accent)" />
      <rect x="82" y="129" width="124" height="10" rx="5" fill="var(--color-ink)" />
      <rect x="82" y="146" width="84" height="7" rx="3.5" fill="var(--color-ink-muted)" />
      <rect x="240" y="130" width="80" height="22" rx="11" fill="var(--color-interview-surface)" />
      <circle cx="253" cy="141" r="3" fill="var(--color-interview-dot)" />
      <rect x="262" y="138" width="46" height="6" rx="3" fill="var(--color-interview)" />

      {/* Card 3: Offer */}
      <rect
        x="32"
        y="186"
        width="296"
        height="60"
        rx="12"
        fill="var(--color-surface)"
        stroke="var(--color-line)"
      />
      <rect x="48" y="202" width="28" height="28" rx="8" fill="var(--color-offer-surface)" />
      <rect x="88" y="204" width="104" height="10" rx="5" fill="var(--color-ink)" fillOpacity="0.85" />
      <rect x="88" y="220" width="68" height="7" rx="3.5" fill="var(--color-ink-muted)" />
      <rect x="248" y="205" width="64" height="22" rx="11" fill="var(--color-offer-surface)" />
      <circle cx="261" cy="216" r="3" fill="var(--color-offer-dot)" />
      <rect x="270" y="213" width="30" height="6" rx="3" fill="var(--color-offer)" />
    </svg>
  )
}

export function Landing() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar />

      <main>
        <section className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-accent">
              Pelacak lamaran kerja developer
            </p>
            <h1 className="mt-4 max-w-[20ch] text-4xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
              Berhenti menebak lamaran mana yang masih hidup.
            </h1>
            <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-ink-secondary">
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
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <HeroIllustration />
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
