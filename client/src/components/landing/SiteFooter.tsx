import { Link } from 'react-router-dom'
import { LogoMark } from '../ui/Logo'

const linkClass =
  'inline-flex min-h-10 min-w-10 items-center justify-center text-[13px] font-medium text-ink-secondary transition-ui hover:text-ink'

export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid gap-8 py-10 sm:grid-cols-12 sm:gap-6 sm:py-12">
          <div className="sm:col-span-5">
            <div className="flex items-center gap-2.5">
              <LogoMark size={20} className="text-ink" />
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
                DevHunter
              </span>
            </div>
            <p className="mt-3 max-w-[32ch] text-[13px] leading-5 text-ink-secondary">
              Pelacak lamaran kerja untuk developer.
            </p>
            <p className="mono-label mt-4 text-ink-muted">devhunter / catatan lamaran</p>
          </div>

          <nav aria-label="Navigasi kaki halaman" className="sm:col-span-7">
            <p className="mono-label text-ink-muted">Navigasi cepat</p>
            <div className="mt-3 flex flex-wrap items-start gap-x-6 gap-y-2">
              <a href="#fitur" className={linkClass}>
                Fitur
              </a>
              <a href="#cara-kerja" className={linkClass}>
                Cara kerja
              </a>
              {signedIn ? (
                <Link to="/app" className={linkClass}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className={linkClass}>
                    Masuk
                  </Link>
                  <Link to="/register" className={linkClass}>
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>

        <dl className="grid grid-cols-2 gap-px border-y border-line bg-line sm:grid-cols-3">
          <div className="bg-canvas py-3 sm:px-4">
            <dt className="mono-label text-ink-muted">Versi</dt>
            <dd className="mt-1 text-[13px] text-ink">0.1.0</dd>
          </div>
          <div className="bg-canvas py-3 sm:px-4">
            <dt className="mono-label text-ink-muted">Tumpukan</dt>
            <dd className="mt-1 text-[13px] text-ink">React · Express · Postgres</dd>
          </div>
          <div className="col-span-2 bg-canvas py-3 sm:col-span-1 sm:px-4">
            <dt className="mono-label text-ink-muted">Data</dt>
            <dd className="mt-1 text-[13px] text-ink">Postgres per akun</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <p className="mono-label text-ink-muted">Dibuat untuk melacak, bukan pajangan</p>
          <a href="#atas" className={linkClass}>
            Kembali ke atas
          </a>
        </div>
      </div>
    </footer>
  )
}
