import { Link } from 'react-router-dom'

const linkClass = 'text-[13px] text-ink-secondary transition-colors hover:text-ink'

export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-[13px] font-semibold text-ink">DevHunter</p>
          <p className="mt-1 text-xs text-ink-muted">Pelacak lamaran kerja untuk developer.</p>
        </div>
        <nav aria-label="Tautan kaki halaman" className="flex items-center gap-5">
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
          <a href="#fitur" className={linkClass}>
            Fitur
          </a>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3 sm:px-6">
          <span className="mono-label text-ink-muted">v0.1.0</span>
          <span className="mono-label text-ink-muted">React · Express · Postgres</span>
        </div>
      </div>
    </footer>
  )
}
