import type { Status } from '../../lib/api'
import { statusTone } from '../../lib/status'

type Props = {
  status: Status
  className?: string
}

export function StatusBadge({ status, className = 'py-1' }: Props) {
  const tone = statusTone[status]
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium ${tone.surface} ${tone.text} ${tone.border} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
      {tone.label}
    </span>
  )
}
