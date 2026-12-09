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
export function MetricStrip({ metrics }: { metrics: Metric[] }) {
  return (
    <dl
      aria-label="Metrik lamaran"
      className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-4"
    >
      {metrics.map((metric) => (
        <div key={metric.label} className="bg-surface px-4 py-4 sm:px-5 sm:py-5">
          <dt className="mono-label text-ink-muted">{metric.label}</dt>
          <dd className={`tabular mt-2 text-metric ${toneClass[metric.tone ?? 'ink']}`}>
            {metric.value}
            {metric.hint && (
              <span className="mt-1 block text-xs font-normal leading-4 tracking-normal text-ink-muted">
                {metric.hint}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
