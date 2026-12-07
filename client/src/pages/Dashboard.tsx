import { useEffect, useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, type Application } from '../lib/api'
import { computeDashboardStats } from '../lib/analytics'
import { avatarTone } from '../lib/avatar'
import { buttonClass } from '../lib/button'
import { statusTone } from '../lib/status'
import { StatCard } from '../components/applications/StatCard'
import { Sparkline } from '../components/charts/Sparkline'
import { StatusFunnel } from '../components/charts/StatusFunnel'
import { Button } from '../components/ui/Button'

const dateFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function Dashboard() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loadKey, setLoadKey] = useState(0)

  useEffect(() => {
    let active = true
    api
      .list()
      .then((data) => {
        if (active) setApps(data)
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : 'Gagal memuat ringkasan')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [loadKey])

  function retryLoad() {
    setLoading(true)
    setError('')
    setLoadKey((k) => k + 1)
  }

  const stats = useMemo(() => computeDashboardStats(apps), [apps])

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">Ringkasan</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Pantau laju lamaran mingguan dan tingkat respons rekruter.
          </p>
        </div>
        <Link to="/app" className={buttonClass('secondary', 'small')}>
          Kelola lamaran
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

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

      {loading ? (
        <div className="space-y-6" aria-busy="true">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-[var(--radius-card)] border border-line bg-surface p-5"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="h-64 animate-pulse rounded-[var(--radius-card)] border border-line bg-surface p-5" />
            <div className="h-64 animate-pulse rounded-[var(--radius-card)] border border-line bg-surface p-5" />
          </div>
        </div>
      ) : (
        <>
          <section aria-label="Metrik utama" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Total lamaran" value={stats.total} tone="text-ink" />
            <StatCard label="Tingkat respons" value={`${stats.responseRate}%`} tone="text-accent" />
            <StatCard label="Interview" value={stats.counts.INTERVIEW} tone="text-interview" />
            <StatCard label="Offer" value={stats.counts.OFFER} tone="text-offer" />
          </section>

          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-ink">Lamaran per minggu</h2>
                <span className="text-xs text-ink-muted">8 minggu terakhir</span>
              </div>
              <Sparkline weeks={stats.weeks} />
            </div>

            <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-ink">Sebaran status</h2>
                <span className="text-xs text-ink-muted">{stats.total} total</span>
              </div>
              <StatusFunnel counts={stats.counts} total={stats.total} />
            </div>
          </section>

          <section className="rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-ink">Lamaran terbaru</h2>
              <Link to="/app" className="text-[13px] font-medium text-accent hover:text-accent-hover">
                Lihat semua
              </Link>
            </div>
            {stats.recent.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-muted">
                Belum ada aktivitas.{' '}
                <Link to="/app" className="font-medium text-accent hover:underline">
                  Tambah lamaran pertama
                </Link>
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {stats.recent.map((app) => {
                  const tone = statusTone[app.status]
                  return (
                    <li key={app.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-xs font-semibold ${avatarTone(app.company)}`}
                        >
                          {app.company.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">{app.role}</p>
                          <p className="truncate text-xs text-ink-muted">
                            {app.company} · {dateFmt.format(new Date(app.appliedAt))}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-medium ${tone.surface} ${tone.text} ${tone.border}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
                        {tone.label}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
