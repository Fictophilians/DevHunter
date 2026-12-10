import type { Status } from '../../lib/api'

const toneClass: Record<Status | 'ink', string> = {
  ink: 'text-ink',
  APPLIED: 'text-applied',
  INTERVIEW: 'text-interview',
  OFFER: 'text-offer',
  REJECTED: 'text-rejected',
}

export type Metric = {
  label: string
  value: number | string
  tone?: Status | 'ink'
  hint?: string
}

/**
 * One panel, cells divided by hairlines. Four separate cards made every metric
 * look equally important and equally detached; a single strip reads as one row
 * of numbers and keeps the page from turning into a card grid.
 */
/**
 * `compact` shrinks padding and value size for the landing specimen, where
 * the strip has to share a hero with a chart. The default styling is the
 * dashboard's and does not change.
 */
export function MetricStrip({ metrics, compact = false }: { metrics: Metric[]; compact?: boolean }) {
  const cellClass = compact
    ? 'bg-surface px-3 py-3 sm:px-4 sm:py-3'
    : 'bg-surface px-4 py-4 sm:px-5 sm:py-5'
  const valueClass = compact ? 'mt-1 text-2xl' : 'mt-2 text-metric'
  const hintClass = compact
    ? 'mt-0.5 block text-[11px] font-normal leading-4 tracking-normal text-ink-muted'
    : 'mt-1 block text-xs font-normal leading-4 tracking-normal text-ink-muted'

  return (
    <dl
      aria-label="Metrik lamaran"
      className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-4"
    >
      {metrics.map((metric) => (
        <div key={metric.label} className={cellClass}>
          <dt className="mono-label text-ink-muted">{metric.label}</dt>
          <dd className={`tabular ${valueClass} ${toneClass[metric.tone ?? 'ink']}`}>
            {metric.value}
            {metric.hint && <span className={hintClass}>{metric.hint}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
