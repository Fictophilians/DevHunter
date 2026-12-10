import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LogoMark } from '../ui/Logo'

const linkClass =
  'inline-flex items-center py-2.5 text-[13px] font-medium text-ink-secondary transition-ui hover:text-ink'

// Read once at module load: a render must be a pure function of its props.
const YEAR = new Date().getFullYear()

/**
 * The footer closes the document: identity, the two anchors that exist, then a
 * single machine-read status line. No fact strip and no second CTA — the band
 * directly above already made the offer.
 */
export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid gap-8 py-10 sm:grid-cols-12 sm:gap-6 sm:py-12">
          <div className="sm:col-span-6">
            <div className="flex items-center gap-2.5">
              <LogoMark size={20} className="text-ink" />
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
                DevHunter
              </span>
            </div>
            <p className="mt-3 max-w-[32ch] text-[13px] leading-5 text-ink-secondary">
              Pelacak lamaran kerja untuk developer.
            </p>
          </div>

          <nav aria-label="Navigasi kaki halaman" className="sm:col-span-6 sm:justify-self-end">
            <p className="mono-label text-ink-muted">Navigasi</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-1">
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

        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-line py-1">
          <p className="mono-label text-ink-muted">© {YEAR} DevHunter</p>
          <a
            href="#atas"
            className="mono-label inline-flex min-h-10 items-center gap-1.5 py-2.5 text-ink-secondary transition-ui hover:text-ink"
          >
            Kembali ke atas
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
