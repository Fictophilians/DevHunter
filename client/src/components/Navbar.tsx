import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Logo } from './Logo'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex h-8 items-center rounded-[var(--radius-control)] border px-2.5 text-[13px] transition-colors duration-150 ${
    isActive
      ? 'border-accent/30 bg-accent-subtle font-semibold text-accent-ink'
      : 'border-transparent font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink'
  }`

/**
 * Shared header. `actions` is the right-hand slot so each page owns its primary
 * action instead of the header guessing.
 */
export function Navbar({ actions }: { actions?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <Link to="/" aria-label="DevHunter — beranda" className="shrink-0">
            <Logo />
          </Link>
          <nav aria-label="Navigasi utama" className="flex items-center gap-1">
            <NavLink to="/" end className={(s) => `hidden sm:inline-flex ${navLinkClass(s)}`}>
              Beranda
            </NavLink>
            <NavLink to="/app" className={navLinkClass}>
              Dashboard
            </NavLink>
          </nav>
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  )
}
