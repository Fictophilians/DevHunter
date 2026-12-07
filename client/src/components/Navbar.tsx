import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from './Logo'

/**
 * Shared header. `actions` is the right-hand slot so each page owns its primary
 * action instead of the header guessing. In-app nav links arrive with the app
 * shell (F3.1).
 */
export function Navbar({ actions }: { actions?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="DevHunter — beranda" className="shrink-0">
          <Logo />
        </Link>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  )
}
