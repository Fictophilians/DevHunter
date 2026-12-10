import { useEffect, useState } from 'react'
import { LogOut, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { buttonClass } from '../../lib/button'
import { useLogout } from '../../lib/useLogout'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'

const sections = [
  { href: '#fitur', label: 'Fitur' },
  { href: '#cara-kerja', label: 'Cara kerja' },
]

const inlineLink =
  'inline-flex min-h-10 items-center text-[13px] font-medium text-ink-secondary transition-ui hover:text-ink'
const stackedLink =
  'block border-b border-line px-4 py-3 text-sm font-medium text-ink-secondary transition-ui hover:bg-sunken hover:text-ink'

/**
 * Public header. One header for every width: links collapse into a disclosure
 * panel below `md`, and the border only appears once the page scrolls so the
 * hero does not start with a line across it.
 */
export function Navbar() {
  const { user } = useAuth()
  const { loggingOut, handleLogout } = useLogout()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`sticky top-0 z-20 border-b transition-ui ${
        scrolled ? 'border-line bg-surface/95 backdrop-blur-md' : 'border-transparent bg-canvas/85 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-7">
          <Link to="/" aria-label="DevHunter — beranda" className="shrink-0" onClick={() => setOpen(false)}>
            <Logo />
          </Link>
          <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
            {sections.map((section) => (
              <a key={section.href} href={section.href} className={inlineLink}>
                {section.label}
              </a>
            ))}
            {user && (
              <Link to="/app" className={inlineLink}>
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <>
              <span className="hidden md:block">
                <Link to="/app" className={buttonClass('primary', 'small')}>
                  Buka dashboard
                </Link>
              </span>
              <span className="hidden md:block">
                <Button
                  type="button"
                  variant="ghost"
                  size="small"
                  disabled={loggingOut}
                  onClick={() => void handleLogout()}
                  aria-label="Keluar dari akun"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </Button>
              </span>
            </>
          ) : (
            <>
              <span className="hidden sm:block">
                <Link to="/login" className={buttonClass('ghost', 'small')}>
                  Masuk
                </Link>
              </span>
              <Link to="/register" className={buttonClass('primary', 'small')}>
                Daftar
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls="menu-publik"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-ink-secondary transition-ui hover:bg-sunken hover:text-ink md:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav
        id="menu-publik"
        aria-label="Navigasi utama"
        data-open={open}
        inert={!open}
        className="mobile-nav border-t border-line bg-surface md:hidden"
      >
          {sections.map((section) => (
            <a key={section.href} href={section.href} className={stackedLink} onClick={() => setOpen(false)}>
              {section.label}
            </a>
          ))}
          {user ? (
            <>
              <Link to="/app" className={stackedLink} onClick={() => setOpen(false)}>
                Dashboard
              </Link>
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
                className="block w-full cursor-pointer px-4 py-3 text-left text-sm font-medium text-ink-secondary transition-ui hover:bg-sunken hover:text-ink disabled:opacity-50"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={stackedLink} onClick={() => setOpen(false)}>
                Masuk
              </Link>
              <Link to="/register" className={stackedLink} onClick={() => setOpen(false)}>
                Daftar
              </Link>
            </>
          )}
      </nav>
    </header>
  )
}
