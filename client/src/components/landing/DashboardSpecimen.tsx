import { Sparkline } from '../charts/Sparkline'
import { StatusFunnel } from '../charts/StatusFunnel'
import { CompanyAvatar } from '../applications/CompanyAvatar'
import { MetricStrip } from '../applications/MetricStrip'
import { StatusBadge } from '../applications/StatusBadge'
import { specimenStats } from './specimen'

const { total, counts, responseRate, weeks, recent } = specimenStats
const responded = counts.INTERVIEW + counts.OFFER + counts.REJECTED

/**
 * A still of the real dashboard: the same MetricStrip, Sparkline, and
 * StatusFunnel the application renders, fed with the specimen dataset.
 * Static and decorative — nothing inside is focusable, and the figure is
 * hidden from assistive technology so the hero copy carries the meaning.
 */
export function DashboardSpecimen({ caption = 'Contoh tampilan dashboard' }: { caption?: string }) {
  return (
    <figure aria-hidden="true" className="w-full">
      <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line-strong bg-surface transition-ui hover:border-ink-muted">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-sunken/60 px-4 py-2">
          <span className="mono-label text-ink-muted">devhunter / dashboard</span>
          <span className="mono-label text-ink-muted">{total} lamaran</span>
        </div>

        <div className="space-y-4 p-3">
          <MetricStrip
            compact
            metrics={[
              { label: 'Total', value: total },
              {
                label: 'Respons',
                value: `${responseRate}%`,
                hint: `${responded}/${total} dibalas`,
              },
              { label: 'Interview', value: counts.INTERVIEW, tone: 'INTERVIEW' },
              { label: 'Offer', value: counts.OFFER, tone: 'OFFER' },
            ]}
          />

          {/* The chart takes the full width so its eight week labels stay
              readable; funnel and recent list share the row below it. */}
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <p className="text-[13px] font-semibold text-ink">Lamaran per minggu</p>
              <span className="mono-label text-ink-muted">8 minggu</span>
            </div>
            <Sparkline weeks={weeks} heightClass="h-24" preserveAspectRatio="none" />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <p className="text-[13px] font-semibold text-ink">Sebaran status</p>
                <span className="mono-label text-ink-muted">{total} total</span>
              </div>
              <StatusFunnel counts={counts} total={total} />
            </div>

            <div className="min-w-0">
              <div className="mb-1 flex items-baseline justify-between gap-3 border-b border-line pb-2">
                <p className="text-[13px] font-semibold text-ink">Lamaran terbaru</p>
                <span className="mono-label text-ink-muted">3 terbaru</span>
              </div>
              <ul className="divide-y divide-line">
                {recent.slice(0, 3).map((app) => (
                  <li
                    key={app.id}
                    className="-mx-2 flex items-center gap-3 rounded-[var(--radius-control)] px-2 py-1.5 transition-ui hover:bg-sunken/50"
                  >
                    <CompanyAvatar name={app.company} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] text-ink">
                        <span className="font-semibold">{app.role}</span>{' '}
                        <span className="text-ink-muted">· {app.company}</span>
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2">
          <span className="mono-label text-ink-muted">8 minggu terakhir</span>
          <span className="mono-label text-ink-muted">data contoh</span>
        </div>
      </div>

      <figcaption className="mt-2 flex items-center gap-2">
        <span className="h-px w-6 bg-line-strong" />
        <span className="mono-label text-ink-muted">{caption}</span>
      </figcaption>
    </figure>
  )
}
