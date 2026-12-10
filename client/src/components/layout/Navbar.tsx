import { useEffect, useRef, useState } from 'react'
import { LogOut, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { buttonClass } from '../../lib/button'
import { useLogout } from '../../lib/useLogout'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'

const sections = [
  { id: 'fitur', href: '#fitur', label: 'Fitur' },
  { id: 'cara-kerja', href: '#cara-kerja', label: 'Cara kerja' },
  { id: 'faq', href: '#faq', label: 'FAQ' },
]

const inlineLink =
  'section-marker relative inline-flex min-h-10 items-center text-[13px] font-medium text-ink-secondary transition-ui hover:text-ink'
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
  const [active, setActive] = useState('')
  const progressRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /*
   * The reading position drives two things: the 2px bar at the foot of the
   * header, and which section link counts as the current location. Both are
   * pure functions of scrollY and the section boxes, so they are computed in
   * the scroll handler; nothing is left waiting on a frame that a hidden tab
   * would never deliver.
   */
  useEffect(() => {
    const bar = progressRef.current
    let scrollable = 0

    const measure = () => {
      scrollable = document.documentElement.scrollHeight - window.innerHeight
    }

    const update = () => {
      if (bar) {
        const ratio = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0
        bar.style.transform = `scaleX(${ratio})`
      }

      let current = ''
      for (const section of sections) {
        const element = document.getElementById(section.id)
        // A section counts as current once its heading passes 40% of the
        // viewport — reading it, not merely touching the header.
        if (element && element.getBoundingClientRect().top <= window.innerHeight * 0.4) {
          current = section.href
        }
      }
      setActive(current)
    }

    const remeasure = () => {
      measure()
      update()
    }

    remeasure()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', remeasure)
    window.addEventListener('load', remeasure)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', remeasure)
      window.removeEventListener('load', remeasure)
    }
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
          <Link to="/" aria-label="DevHunter — beranda" className="inline-flex min-h-10 shrink-0 items-center" onClick={() => setOpen(false)}>
            <Logo />
          </Link>
          <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
            {sections.map((section) => (
              <a
                key={section.href}
                href={section.href}
                aria-current={active === section.href ? 'location' : undefined}
                className={`${inlineLink} ${active === section.href ? 'text-ink' : ''}`}
              >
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

      {/* Reading position. Two pixels, scaled from the left, never a layout change. */}
      <span
        ref={progressRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand"
        style={{ transform: 'scaleX(0)' }}
      />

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
