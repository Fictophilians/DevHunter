import { STATUSES, type Status } from '../../lib/api'
import { StatusBadge } from '../applications/StatusBadge'
import { specimenStats } from './specimen'

const statusMeaning: Record<Status, string> = {
  APPLIED: 'Terkirim, menunggu kabar',
  INTERVIEW: 'Sedang di tahap wawancara',
  OFFER: 'Sudah ada tawaran',
  REJECTED: 'Ditutup, tetap tercatat',
}

/**
 * The four statuses as four hairline-divided cells. Colour helps the eye land,
 * the label and count carry the meaning — and the counts come from the same
 * specimen dataset as the hero, so the page never argues with itself.
 */
export function StatusFeatureRow() {
  const { counts, total } = specimenStats

  return (
    <ol className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {STATUSES.map((status) => {
        const count = counts[status]
        const pct = total === 0 ? 0 : Math.round((count / total) * 100)
        return (
          <li key={status} className="min-w-0 bg-surface p-5 transition-ui hover:bg-sunken/60">
            <div className="flex items-start justify-between gap-3">
              <StatusBadge status={status} />
              <p className="text-right">
                <span className="tabular text-sm font-semibold text-ink">{count}</span>{' '}
                <span className="mono-label text-ink-muted">({pct}%)</span>
              </p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              {statusMeaning[status]}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
