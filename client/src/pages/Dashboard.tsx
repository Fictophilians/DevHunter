import { useMemo } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { computeDashboardStats } from '../lib/analytics'
import { buttonClass } from '../lib/button'
import { useApplications } from '../lib/useApplications'
import { useFadeSwap } from '../lib/useFadeSwap'
import { MetricStrip } from '../components/applications/MetricStrip'
import { CompanyAvatar } from '../components/applications/CompanyAvatar'
import { StatusBadge } from '../components/applications/StatusBadge'
import { Sparkline } from '../components/charts/Sparkline'
import { StatusFunnel } from '../components/charts/StatusFunnel'
import { Button } from '../components/ui/Button'

const dateFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const panel = 'rounded-[var(--radius-panel)] border border-line bg-surface'

export function Dashboard() {
  const { apps, loading, error, loadFailed, retryLoad } = useApplications('Gagal memuat ringkasan')
  const skeletonFading = useFadeSwap(loading)
  const stats = useMemo(() => computeDashboardStats(apps), [apps])
  const responded = stats.counts.INTERVIEW + stats.counts.OFFER + stats.counts.REJECTED

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">Ringkasan</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Laju delapan minggu terakhir dan tingkat respons rekruter.
          </p>
        </div>
        <Link to="/app" className={buttonClass('secondary', 'small')}>
          Kelola lamaran
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-rejected/30 bg-rejected-surface px-4 py-3 text-sm text-rejected"
        >
          <span>{error}</span>
          <Button type="button" variant="secondary" size="small" onClick={retryLoad}>
            Coba lagi
          </Button>
        </div>
      )}

      <div className="fade-swap">
        {(loading || skeletonFading) && (
          <div
            className={`space-y-6 ${skeletonFading ? 'fade-swap-out' : ''}`}
            aria-busy="true"
            aria-label="Memuat ringkasan"
          >
            <div className="h-[210px] animate-pulse rounded-[var(--radius-panel)] border border-line bg-surface sm:h-[123px]" />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="h-[284px] animate-pulse rounded-[var(--radius-panel)] border border-line bg-surface lg:col-span-7" />
              <div className="h-[231px] animate-pulse rounded-[var(--radius-panel)] border border-line bg-surface lg:h-[284px] lg:col-span-5" />
            </div>
          </div>
        )}
        {!loading && !loadFailed && (
          <div className={`space-y-8 ${skeletonFading ? 'fade-swap-in' : ''}`}>
            <section aria-label="Metrik utama">
              <MetricStrip
                metrics={[
                  { label: 'Total', value: stats.total },
                  {
                    label: 'Respons',
                    value: `${stats.responseRate}%`,
                    hint: `${responded}/${stats.total} dibalas`,
                  },
                  { label: 'Interview', value: stats.counts.INTERVIEW, tone: 'INTERVIEW' },
                  { label: 'Offer', value: stats.counts.OFFER, tone: 'OFFER' },
                ]}
              />
            </section>

            <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className={`${panel} p-5 lg:col-span-7`}>
                <div className="mb-4 flex items-baseline justify-between gap-3">
                  <h2 className="text-[15px] font-semibold text-ink">Lamaran per minggu</h2>
                  <span className="mono-label text-ink-muted">8 minggu</span>
                </div>
                <Sparkline weeks={stats.weeks} />
              </div>

              <div className={`${panel} p-5 lg:col-span-5`}>
                <div className="mb-4 flex items-baseline justify-between gap-3">
                  <h2 className="text-[15px] font-semibold text-ink">Sebaran status</h2>
                  <span className="mono-label text-ink-muted">{stats.total} total</span>
                </div>
                <StatusFunnel counts={stats.counts} total={stats.total} />
              </div>
            </section>

            <section className={panel}>
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                <h2 className="text-[15px] font-semibold text-ink">Lamaran terbaru</h2>
                <Link
                  to="/app"
                  className="text-[13px] font-medium text-ink-secondary transition-ui hover:text-ink"
                >
                  Lihat semua
                </Link>
              </div>

              {stats.recent.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-ink-secondary">
                  Belum ada aktivitas.{' '}
                  <Link to="/app" className="font-medium text-ink underline-offset-4 hover:underline">
                    Tambah lamaran pertama
                  </Link>
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {stats.recent.map((app) => (
                    <li
                      key={app.id}
                      className="flex items-center gap-3 px-5 py-3 transition-ui hover:bg-sunken/50"
                    >
                      <CompanyAvatar name={app.company} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{app.role}</p>
                        <p className="truncate text-xs text-ink-muted">{app.company}</p>
                      </div>
                      <time
                        dateTime={app.appliedAt}
                        className="mono-label hidden shrink-0 text-ink-muted sm:block"
                      >
                        {dateFmt.format(new Date(app.appliedAt))}
                      </time>
                      <StatusBadge status={app.status} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
