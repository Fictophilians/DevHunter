import type { Status } from '../../lib/api'
import { statusTone } from '../../lib/status'

type Props = {
  status: Status
  className?: string
}

export function StatusBadge({ status, className = '' }: Props) {
  const tone = statusTone[status]
  return (
    <span
      className={`mono-label inline-flex h-6 shrink-0 items-center rounded-[var(--radius-control)] border px-2 transition-ui ${tone.surface} ${tone.text} ${tone.border} ${className}`}
    >
      <span key={status} className="animate-status inline-flex items-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
        {tone.label}
      </span>
    </span>
  )
}
