import { STATUSES, type Status } from '../../lib/api'
import { statusTone } from '../../lib/status'

const statusColorVar: Record<Status, string> = {
  APPLIED: 'var(--color-applied-dot)',
  INTERVIEW: 'var(--color-interview-dot)',
  OFFER: 'var(--color-offer-dot)',
  REJECTED: 'var(--color-rejected-dot)',
}

export function StatusFunnel({
  counts,
  total,
}: {
  counts: Record<Status, number>
  total: number
}) {
  if (total === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-[var(--radius-control)] border border-dashed border-line bg-canvas/60 px-4 text-center text-sm text-ink-muted">
        Tambahkan lamaran pertama untuk melihat sebaran status.
      </div>
    )
  }

  const width = 400
  const height = 24
  const segments: { status: Status; x: number; width: number; color: string }[] = []
  let cursor = 0
  for (const status of STATUSES) {
    if (counts[status] <= 0) continue
    const segWidth = (counts[status] / total) * width
    segments.push({ status, x: cursor, width: segWidth, color: statusColorVar[status] })
    cursor += segWidth
  }

  const summary = STATUSES.map((s) => `${statusTone[s].label} ${counts[s]}`).join(', ')

  return (
    <div className="space-y-4">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-6 w-full overflow-hidden rounded-[var(--radius-control)] bg-sunken"
        role="img"
        aria-label={`Sebaran ${total} lamaran: ${summary}.`}
      >
        {segments.map((seg, index) => (
          <rect
            key={seg.status}
            className="chart-bar"
            style={{ animationDelay: `${index * 30}ms` }}
            x={seg.x}
            y={0}
            width={seg.width}
            height={height}
            fill={seg.color}
          />
        ))}
      </svg>

      <ul className="space-y-2.5">
        {STATUSES.map((status) => {
          const count = counts[status]
          const pct = Math.round((count / total) * 100)
          const tone = statusTone[status]
          return (
            <li key={status} className="flex items-center justify-between gap-3 text-sm">
              <span className="inline-flex items-center gap-2 text-ink-secondary">
                <span className={`h-2.5 w-2.5 rounded-full ${tone.dot}`} aria-hidden="true" />
                {tone.label}
              </span>
              <span className="tabular font-medium text-ink">
                {count} <span className="text-xs font-normal text-ink-muted">({pct}%)</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
