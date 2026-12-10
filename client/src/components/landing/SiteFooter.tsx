import { ArrowRight, ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LogoMark } from '../ui/Logo'

const columnLinkClass =
  'flex min-h-10 items-center text-sm text-action-ink/75 transition-ui hover:translate-x-0.5 hover:text-action-ink'

// Read once at module load: a render must be a pure function of its props.
const YEAR = new Date().getFullYear()

/**
 * The page closes on one dark band that carries both jobs: the final offer
 * on top, then the professional footer underneath — brand, real link groups,
 * and the legal line. Flat --color-action with --color-action-ink text; no
 * gradient, no invented columns, no placeholder destinations.
 */
export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="site-footer-dark bg-action text-action-ink">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-6 border-b border-canvas/15 py-12 sm:flex-row sm:items-center sm:justify-between sm:py-14">
          <div>
            <h2 id="cta-heading" className="text-xl font-semibold tracking-[-0.02em]">
              Rapikan catatan lamaranmu sekarang.
            </h2>
            <p className="mt-1.5 text-sm text-action-ink/70">
              Cukup isi perusahaan dan posisi untuk memulai.
            </p>
          </div>
          <Link
            to={signedIn ? '/app' : '/register'}
            className="group inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-[var(--radius-control)] bg-canvas px-4 text-sm font-medium text-ink transition-ui active-press hover:bg-canvas/85 sm:self-center"
          >
            {signedIn ? 'Buka dashboard' : 'Buat akun gratis'}
            <ArrowRight
              className="h-4 w-4 transition-ui group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-12 sm:gap-6">
          <div className="sm:col-span-6">
            <div className="flex items-center gap-2.5">
              <LogoMark size={28} className="text-canvas" />
              <span className="text-lg font-bold tracking-[-0.02em]">DevHunter</span>
            </div>
            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-action-ink/70">
              Pelacak lamaran kerja untuk developer. Catat posisi, perbarui status, dan baca
              progresmu di satu tempat.
            </p>
          </div>

          <nav aria-label="Navigasi produk" className="sm:col-span-3">
            <p className="mono-label text-action-ink/60">Produk</p>
            <ul className="mt-2">
              <li>
                <a href="#fitur" className={columnLinkClass}>
                  Fitur
                </a>
              </li>
              <li>
                <a href="#cara-kerja" className={columnLinkClass}>
                  Cara kerja
                </a>
              </li>
              <li>
                <a href="#faq" className={columnLinkClass}>
                  FAQ
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Navigasi akun" className="sm:col-span-3">
            <p className="mono-label text-action-ink/60">Akun</p>
            <ul className="mt-2">
              {signedIn ? (
                <li>
                  <Link to="/app" className={columnLinkClass}>
                    Dashboard
                  </Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link to="/login" className={columnLinkClass}>
                      Masuk
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className={columnLinkClass}>
                      Daftar
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-canvas/15 py-2">
          <p className="mono-label text-action-ink/60">© {YEAR} DevHunter</p>
          <a
            href="#atas"
            className="group mono-label inline-flex min-h-10 items-center gap-1.5 text-action-ink/75 transition-ui hover:text-action-ink"
          >
            Kembali ke atas
            <ArrowUp
              className="h-3 w-3 transition-ui group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </footer>
  )
}
