import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { api, type Application, type NewApplication, type Status } from '../lib/api'
import { ApplicationCard } from '../components/applications/ApplicationCard'
import { ApplicationForm } from '../components/applications/ApplicationForm'
import { ApplicationTable } from '../components/applications/ApplicationTable'
import { StatCard } from '../components/applications/StatCard'
import { Toolbar, type SortOrder, type ViewMode } from '../components/applications/Toolbar'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { LogoMark } from '../components/ui/Logo'
import { Toaster } from '../components/ui/Toast'
import { statusTone } from '../lib/status'
import { useApplications } from '../lib/useApplications'
import { useToast } from '../lib/useToast'

const VIEW_STORAGE_KEY = 'dh_apps_view'

function readSavedView(): ViewMode {
  try {
    return window.localStorage.getItem(VIEW_STORAGE_KEY) === 'table' ? 'table' : 'cards'
  } catch {
    return 'cards'
  }
}

export function Applications() {
  const { apps, setApps, loading, error, setError, loadFailed, retryLoad } = useApplications()
  const [formState, setFormState] = useState<{
    open: boolean
    app: Application | null
    seq: number
  }>({ open: false, app: null, seq: 0 })
  const [deleteState, setDeleteState] = useState<{
    target: Application | null
    error: string
    busy: boolean
  }>({ target: null, error: '', busy: false })
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Status | 'ALL'>('ALL')
  const [sort, setSort] = useState<SortOrder>('newest')
  const [view, setView] = useState<ViewMode>(readSavedView)
  const toast = useToast()

  function changeView(next: ViewMode) {
    setView(next)
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
  }

  function openForm(app: Application | null = null) {
    setFormState((prev) => ({ open: true, app, seq: prev.seq + 1 }))
  }

  async function saveApplication(body: NewApplication) {
    setError('')
    const target = formState.app
    if (target) {
      const updated = await api.update(target.id, body)
      setApps((prev) => prev.map((a) => (a.id === target.id ? updated : a)))
      toast.success('Lamaran diperbarui')
      return
    }
    const created = await api.create(body)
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

  async function confirmDelete() {
    const target = deleteState.target
    if (!target) return

    setDeleteState((prev) => ({ ...prev, error: '', busy: true }))
    try {
      await api.remove(target.id)
      setApps((prev) => prev.filter((a) => a.id !== target.id))
      setDeleteState({ target: null, error: '', busy: false })
      toast.success('Lamaran dihapus')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus lamaran'
      setDeleteState((prev) => ({ ...prev, error: message, busy: false }))
    }
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return apps
      .filter(
        (a) =>
          (filter === 'ALL' || a.status === filter) &&
          (!q || a.company.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)),
      )
      .sort((a, b) => {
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
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">Daftar Lamaran</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Catat, perbarui status, dan pantau semua lamaran kerjamu.
          </p>
        </div>
        <Button type="button" onClick={() => openForm()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah lamaran
        </Button>
      </div>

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
        view={view}
        onView={changeView}
        counts={counts}
      />

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-rejected/30 bg-rejected-surface px-4 py-3 text-sm text-rejected"
        >
          <span>{error}</span>
          {loadFailed && (
            <Button type="button" variant="secondary" size="small" onClick={retryLoad}>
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
      ) : loadFailed ? null : visible.length === 0 ? (
        <div className="rounded-[var(--radius-panel)] border border-dashed border-line-strong bg-surface/60 px-6 py-16 text-center">
          <LogoMark size={48} accent={false} className="mx-auto text-ink-muted" />
          <p className="mt-4 text-sm text-ink-secondary">
            {apps.length === 0
              ? 'Belum ada lamaran. Mulai catat lamaran pertamamu.'
              : 'Tidak ada lamaran yang cocok dengan filter ini.'}
          </p>
          {apps.length === 0 ? (
            <Button type="button" onClick={() => openForm()} className="mt-5">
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
      ) : view === 'table' ? (
        <>
          <div className="hidden md:block">
            <ApplicationTable
              apps={visible}
              onStatus={setStatus}
              onEdit={openForm}
              onDelete={(target) => setDeleteState({ target, error: '', busy: false })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:hidden">
            {visible.map((app) => (
              <ApplicationCard
                key={app.id}
                app={app}
                onStatus={setStatus}
                onEdit={openForm}
                onDelete={(target) => setDeleteState({ target, error: '', busy: false })}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((app) => (
            <ApplicationCard
              key={app.id}
              app={app}
              onStatus={setStatus}
              onEdit={openForm}
              onDelete={(target) => setDeleteState({ target, error: '', busy: false })}
            />
          ))}
        </div>
      )}

      <ApplicationForm
        key={formState.seq}
        open={formState.open}
        initialValue={formState.app}
        onClose={() => setFormState((prev) => ({ ...prev, open: false }))}
        onSubmit={saveApplication}
      />
      <ConfirmDialog
        open={Boolean(deleteState.target)}
        title="Hapus lamaran?"
        description={
          deleteState.target
            ? `Lamaran ${deleteState.target.role} di ${deleteState.target.company} akan dihapus permanen.`
            : ''
        }
        error={deleteState.error}
        busy={deleteState.busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteState({ target: null, error: '', busy: false })}
      />
      <Toaster toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  )
}
