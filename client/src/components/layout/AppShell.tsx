import { BarChart3, Briefcase, LogOut } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { useLogout } from '../../lib/useLogout'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'

const navItems = [
  { to: '/app', label: 'Lamaran', index: '01', icon: Briefcase, end: true },
  { to: '/app/dashboard', label: 'Dashboard', index: '02', icon: BarChart3, end: false },
] as const

const navItemClass =
  'rail-marker relative flex items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm transition-ui before:absolute before:left-0 before:top-1/2 before:h-4 before:w-0.5 before:-translate-y-1/2'

const sidebarLinkClass = ({ isActive }: { isActive: boolean }) =>
  `${navItemClass} ${
    isActive
      ? 'bg-sunken font-semibold text-ink'
      : 'font-medium text-ink-secondary hover:bg-sunken hover:text-ink'
  }`

const bottomLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rail-marker relative flex flex-1 flex-col items-center justify-center gap-1 px-2 pb-2 pt-1.5 transition-ui before:absolute before:inset-x-0 before:top-0 before:h-0.5 ${
    isActive
      ? 'font-semibold text-ink'
      : 'font-medium text-ink-muted hover:text-ink'
  }`

function initialOf(name?: string) {
  return name?.trim().charAt(0).toUpperCase() || '?'
}

/**
 * Application frame: a static rail on desktop, a top bar plus bottom tabs on
 * mobile. Nothing floats; the rail and the bars are separated from the page by
 * a single hairline so the content stays the brightest thing on screen.
 */
export function AppShell() {
  const { user } = useAuth()
  const { loggingOut, handleLogout } = useLogout()
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen bg-canvas text-ink md:flex">
      <a
        href="#konten"
        className="sr-only rounded-[var(--radius-control)] bg-action px-4 py-2 text-sm font-medium text-action-ink focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Langsung ke konten
      </a>

      {/* Desktop rail */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-line md:bg-surface">
        <div className="flex h-16 items-center border-b border-line px-5">
          <Link to="/" aria-label="DevHunter — beranda" className="inline-flex min-h-10 items-center">
            <Logo />
          </Link>
        </div>

        <nav aria-label="Navigasi aplikasi" className="flex-1 px-3 py-5">
          <p className="mono-label px-3 pb-2 text-ink-muted">Menu</p>
          <ul className="space-y-0.5">
            {navItems.map(({ to, label, index, icon: Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={sidebarLinkClass}>
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {label}
                  <span className="mono-label ml-auto text-ink-muted" aria-hidden="true">
                    {index}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-line p-3">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-[var(--radius-control)] border border-line bg-sunken text-[11px] font-semibold text-ink-secondary"
            >
              {initialOf(user?.username)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium leading-tight text-ink">
                {user?.username ?? 'Akun'}
              </p>
              <p className="mono-label text-ink-muted">masuk</p>
            </div>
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
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur-md md:hidden">
        <Link to="/" aria-label="DevHunter — beranda" className="inline-flex min-h-10 items-center">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-[var(--radius-control)] border border-line bg-sunken text-[11px] font-semibold text-ink-secondary"
          >
            {initialOf(user?.username)}
          </span>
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
        </div>
      </header>

      <main id="konten" tabIndex={-1} className="min-w-0 flex-1 pb-20 focus:outline-none md:pb-0">
        {/* The key restarts the entrance when the route changes; the frame
            around it stays put, so the rail and tabs never flicker. */}
        <div
          key={pathname}
          className="route-enter mx-auto max-w-[1120px] px-4 py-6 sm:px-6 sm:py-8"
        >
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Navigasi aplikasi"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={bottomLinkClass}>
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="mono-label">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
