import { useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import {
  api,
  type Application,
  type NewApplication,
  type Status,
  type UpdateApplication,
} from './api'
import { ApplicationCard } from './components/ApplicationCard'
import { ApplicationForm } from './components/ApplicationForm'
import { Logo, LogoMark } from './components/Logo'
import { StatCard } from './components/StatCard'
import { Toaster } from './components/Toast'
import { Toolbar, type SortOrder } from './components/Toolbar'
import { Button } from './components/ui/Button'
import { ConfirmDialog } from './components/ui/ConfirmDialog'
import { statusTone } from './lib/status'
import { useToast } from './lib/useToast'

export default function App() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)
  const [formState, setFormState] = useState<{
    open: boolean
    app: Application | null
    seq: number
  }>({ open: false, app: null, seq: 0 })
  const [deleteTarget, setDeleteTarget] = useState<Application | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Status | 'ALL'>('ALL')
  const [sort, setSort] = useState<SortOrder>('newest')
  const toast = useToast()

  useEffect(() => {
    let active = true
    api
      .list()
      .then((data) => {
        if (active) setApps(data)
      })
      .catch((e: unknown) => {
        if (!active) return
        setLoadFailed(true)
        setError(e instanceof Error ? e.message : 'Gagal memuat daftar lamaran')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function retryLoad() {
    setLoading(true)
    setError('')
    setLoadFailed(false)
    try {
      const data = await api.list()
      setApps(data)
    } catch (e) {
      setLoadFailed(true)
      setError(e instanceof Error ? e.message : 'Gagal memuat daftar lamaran')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setFormState((prev) => ({ open: true, app: null, seq: prev.seq + 1 }))
  }

  function openEdit(app: Application) {
    setFormState((prev) => ({ open: true, app, seq: prev.seq + 1 }))
  }

  async function saveApplication(body: NewApplication | UpdateApplication) {
    setError('')
    const target = formState.app
    if (target) {
      const updated = await api.update(target.id, body as UpdateApplication)
      setApps((prev) => prev.map((a) => (a.id === target.id ? updated : a)))
      toast.success('Lamaran diperbarui')
      return
    }
    const created = await api.create(body as NewApplication)
    setApps((prev) => [created, ...prev])
    toast.success('Lamaran ditambahkan')
  }

  async function setStatus(id: string, status: Status) {
    const previous = apps.find((a) => a.id === id)
    if (!previous || previous.status === status) return

    setError('')
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
    try {
      const updated = await api.update(id, { status })
      setApps((prev) => prev.map((a) => (a.id === id ? updated : a)))
      toast.success(`Status → ${statusTone[status].label}`)
    } catch (err) {
      setApps((prev) => prev.map((a) => (a.id === id ? previous : a)))
      const message = err instanceof Error ? err.message : 'Gagal mengubah status'
      setError(message)
      toast.error(message)
    }
  }

  function requestDelete(id: string) {
    const target = apps.find((a) => a.id === id)
    if (target) setDeleteTarget(target)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setError('')
    setDeleting(true)
    try {
      await api.remove(deleteTarget.id)
      setApps((prev) => prev.filter((a) => a.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast.success('Lamaran dihapus')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus lamaran'
      setError(message)
      toast.error(message)
    } finally {
      setDeleting(false)
    }
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = apps.filter(
      (a) =>
        (filter === 'ALL' || a.status === filter) &&
        (!q || a.company.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)),
    )
    return [...filtered].sort((a, b) => {
      if (sort === 'company') {
        const cmp = a.company.localeCompare(b.company, 'id', { sensitivity: 'base' })
        if (cmp !== 0) return cmp
      }
      const timeA = new Date(a.appliedAt).getTime()
      const timeB = new Date(b.appliedAt).getTime()
      return sort === 'oldest' ? timeA - timeB : timeB - timeA
    })
  }, [apps, query, filter, sort])

  const counts = useMemo<Record<Status | 'ALL', number>>(() => {
    const next: Record<Status | 'ALL', number> = {
      ALL: apps.length,
      APPLIED: 0,
      INTERVIEW: 0,
      OFFER: 0,
      REJECTED: 0,
    }
    for (const app of apps) {
      next[app.status] += 1
    }
    return next
  }, [apps])

  return (
    <div className="min-h-screen bg-canvas text-ink selection:bg-accent selection:text-white">
      <header className="sticky top-0 z-10 border-b border-line bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <Button type="button" onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah lamaran
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 sm:px-6">
        <section aria-label="Ringkasan lamaran" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Total" value={counts.ALL} tone="text-ink" />
          <StatCard label="Interview" value={counts.INTERVIEW} tone="text-interview" />
          <StatCard label="Offer" value={counts.OFFER} tone="text-offer" />
          <StatCard label="Rejected" value={counts.REJECTED} tone="text-rejected" />
        </section>

        <Toolbar
          query={query}
          onQuery={setQuery}
          filter={filter}
          onFilter={setFilter}
          sort={sort}
          onSort={setSort}
          counts={counts}
        />

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-rejected/30 bg-rejected-surface px-4 py-3 text-sm text-rejected"
          >
            <span>{error}</span>
            {loadFailed && (
              <Button type="button" variant="secondary" size="small" onClick={() => void retryLoad()}>
                Coba lagi
              </Button>
            )}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex h-44 flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 shrink-0 animate-pulse rounded-[var(--radius-control)] bg-surface-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-surface-muted" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-surface-muted" />
                  </div>
                </div>
                <div className="h-3 w-full animate-pulse rounded bg-surface-muted" />
                <div className="mt-auto flex items-center justify-between pt-1">
                  <div className="h-6 w-20 animate-pulse rounded-full bg-surface-muted" />
                  <div className="h-8 w-24 animate-pulse rounded-[var(--radius-control)] bg-surface-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-[var(--radius-panel)] border border-dashed border-line-strong bg-surface/60 px-6 py-16 text-center">
            <LogoMark size={48} accent={false} className="mx-auto text-ink-muted" />
            <p className="mt-4 text-sm text-ink-secondary">
              {apps.length === 0
                ? 'Belum ada lamaran. Mulai catat lamaran pertamamu.'
                : 'Tidak ada lamaran yang cocok dengan filter ini.'}
            </p>
            {apps.length === 0 ? (
              <Button type="button" onClick={openCreate} className="mt-5">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah lamaran pertama
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="small"
                onClick={() => {
                  setQuery('')
                  setFilter('ALL')
                }}
                className="mt-4"
              >
                Reset filter
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((app) => (
              <ApplicationCard
                key={app.id}
                app={app}
                onStatus={setStatus}
                onEdit={openEdit}
                onDelete={requestDelete}
              />
            ))}
          </div>
        )}
      </main>

      <ApplicationForm
        key={formState.seq}
        open={formState.open}
        initialValue={formState.app}
        onClose={() => setFormState((prev) => ({ ...prev, open: false }))}
        onSubmit={saveApplication}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus lamaran?"
        description={
          deleteTarget
            ? `Lamaran ${deleteTarget.role} di ${deleteTarget.company} akan dihapus permanen.`
            : ''
        }
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <Toaster toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  )
}
