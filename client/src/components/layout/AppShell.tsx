import { useState } from 'react'
import { BarChart3, Briefcase, LogOut } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'

const navItems = [
  { to: '/app', label: 'Lamaran', icon: Briefcase, end: true },
  { to: '/app/dashboard', label: 'Dashboard', icon: BarChart3, end: false },
] as const

const sidebarLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2.5 rounded-[var(--radius-control)] border px-3 py-2 text-sm transition-colors duration-150 ${
    isActive
      ? 'border-accent/30 bg-accent-subtle font-semibold text-accent-ink'
      : 'border-transparent font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink'
  }`

const bottomLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex flex-1 flex-col items-center justify-center gap-1 border-t-2 py-2 text-[11px] transition-colors duration-150 ${
    isActive
      ? 'border-accent bg-accent-subtle/60 font-semibold text-accent-ink'
      : 'border-transparent font-medium text-ink-muted hover:text-ink'
  }`

export function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink selection:bg-accent selection:text-white md:flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-line md:bg-surface">
        <div className="flex h-16 items-center border-b border-line px-5">
          <Link to="/" aria-label="DevHunter — beranda">
            <Logo />
          </Link>
        </div>

        <nav aria-label="Navigasi aplikasi" className="flex-1 space-y-1 p-3">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={sidebarLinkClass}>
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line p-3">
          <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-2 py-1.5">
            <span className="truncate text-[13px] font-medium text-ink-secondary">
              {user?.username ?? 'Akun'}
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
              Keluar
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-line bg-surface/90 px-4 backdrop-blur-md md:hidden">
        <Link to="/" aria-label="DevHunter — beranda">
          <Logo />
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="small"
          disabled={loggingOut}
          onClick={() => void handleLogout()}
          aria-label="Keluar dari akun"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Keluar
        </Button>
      </header>

      <main className="min-w-0 flex-1 pb-20 md:pb-0">
        <div className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Navigasi aplikasi"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-surface/95 backdrop-blur-md md:hidden"
      >
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={bottomLinkClass}>
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
