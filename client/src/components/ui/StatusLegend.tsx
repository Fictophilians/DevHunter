import { STATUSES } from '../../lib/api'
import { statusTone } from '../../lib/status'

/**
 * The four status dots with their labels, in the small muted row style.
 * Shared by the auth rail (desktop) and the mobile auth legend so the two
 * copies cannot drift apart. Callers own spacing and visibility classes.
 */
export function StatusLegend({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}>
      {STATUSES.map((status) => (
        <span key={status} className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
          <span className={`h-1.5 w-1.5 rounded-full ${statusTone[status].dot}`} aria-hidden="true" />
          {statusTone[status].label}
        </span>
      ))}
    </div>
  )
}
