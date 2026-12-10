import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { STATUSES } from '../../lib/api'
import { statusTone } from '../../lib/status'
import { Logo } from '../ui/Logo'
import { AuthArtwork } from './AuthArtwork'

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
          <p className="mono-label text-ink-muted">
            {mode === 'register' ? 'devhunter / daftar' : 'devhunter / masuk'}
          </p>
          <h2 className="mt-3 text-[26px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink">
            {mode === 'register' ? 'Mulai mencatat lamaran pertamamu.' : 'Selamat kembali.'}
          </h2>
          <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-ink-secondary">
            {mode === 'register'
              ? 'Satu daftar untuk semua lamaranmu. Cukup perusahaan dan posisi untuk memulai; sisanya menyusul kapan saja.'
              : 'Lanjutkan dari daftar yang terakhir kamu tinggalkan — status tiap lamaran selalu tampil apa adanya.'}
          </p>

          <div className="mt-8">
            <AuthArtwork mode={mode} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5">
            {STATUSES.map((status) => (
              <span
                key={status}
                className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${statusTone[status].dot}`}
                  aria-hidden="true"
                />
                {statusTone[status].label}
              </span>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}
