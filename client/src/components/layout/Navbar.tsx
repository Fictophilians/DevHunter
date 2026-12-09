import { LogOut } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { buttonClass } from '../../lib/button'
import { useLogout } from '../../lib/useLogout'
import { Logo } from '../ui/Logo'
import { Button } from '../ui/Button'

const navItemClass = (isActive: boolean) =>
  `inline-flex h-8 items-center rounded-[var(--radius-control)] border px-2.5 text-[13px] transition-colors duration-150 ${
    isActive
      ? 'border-accent/30 bg-accent-subtle font-semibold text-accent-ink'
      : 'border-transparent font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink'
  }`

const navLinkClass = ({ isActive }: { isActive: boolean }) => navItemClass(isActive)

/**
 * Public header for the landing page. Guests get a link to the feature section
 * instead of a `Dashboard` link that would only bounce them to `/login`.
 */
export function Navbar() {
  const { user } = useAuth()
  const { loggingOut, handleLogout } = useLogout()

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <Link to="/" aria-label="DevHunter — beranda" className="shrink-0">
            <Logo />
          </Link>
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 sm:flex">
            <NavLink to="/" end className={navLinkClass}>
              Beranda
            </NavLink>
            {user ? (
              <NavLink to="/app" className={navLinkClass}>
                Dashboard
              </NavLink>
            ) : (
              <a href="#fitur" className={navItemClass(false)}>
                Fitur
              </a>
            )}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <Button
              type="button"
              variant="ghost"
              size="small"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              aria-label="Keluar dari akun"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          ) : (
            <>
              <Link to="/login" className={buttonClass('ghost', 'small')}>
                Masuk
              </Link>
              <Link to="/register" className={buttonClass('primary', 'small')}>
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
