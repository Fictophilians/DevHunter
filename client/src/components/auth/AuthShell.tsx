import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ProductPanel } from '../landing/ProductPanel'
import { Logo } from '../ui/Logo'

const points = [
  {
    index: '01',
    title: 'Catat tanpa format',
    body: 'Perusahaan, posisi, tanggal, dan tautan lowongan dalam satu baris.',
  },
  {
    index: '02',
    title: 'Status selalu terlihat',
    body: 'Ubah applied, interview, offer, atau ditolak langsung dari daftar.',
  },
  {
    index: '03',
    title: 'Angka dihitung sendiri',
    body: 'Tren delapan minggu dan tingkat respons tanpa spreadsheet.',
  },
]

/**
 * Auth frame: the form is the whole page on mobile; from `lg` it shares the
 * screen with a preview so a new visitor sees the product before signing up.
 * The preview is decoration only — every real control stays in the form column.
 */
export function AuthShell({ mode, children }: { mode: 'login' | 'register'; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas text-ink lg:grid lg:grid-cols-2">
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 shrink-0 items-center px-4 sm:px-6">
          <Link to="/" aria-label="DevHunter — beranda">
            <Logo />
          </Link>
        </header>

        <main className="flex flex-1 items-center px-4 pb-14 pt-2 sm:px-6">
          <div
            className={`mx-auto w-full max-w-[400px] ${
              mode === 'register' ? 'auth-panel-register' : 'auth-panel-login'
            }`}
          >
            {children}
          </div>
        </main>
      </div>

      <aside
        aria-hidden="true"
        className="hidden border-l border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-y-auto lg:px-12 lg:py-14"
      >
        <div className="mx-auto w-full max-w-[440px]">
          <p className="mono-label text-ink-muted">devhunter / pratinjau</p>
          <h2 className="mt-3 text-[26px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink">
            Lamaran kerja, bukan tebakan.
          </h2>
          <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-ink-secondary">
            Satu daftar yang selalu tahu status terakhir tiap lamaran, dengan angka yang dihitung
            dari datanya sendiri.
          </p>

          <div className="mt-8">
            <ProductPanel caption="Contoh tampilan" />
          </div>

          <ol className="mt-8 space-y-4 border-t border-line pt-6">
            {points.map((point) => (
              <li key={point.index} className="flex gap-4">
                <span className="mono-label shrink-0 pt-0.5 text-ink-muted">{point.index}</span>
                <div>
                  <p className="text-[13px] font-semibold text-ink">{point.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-ink-secondary">
                    {point.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  )
}
