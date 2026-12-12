import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Plus } from 'lucide-react'
import { api, type Application, type NewApplication, type Status } from '../lib/api'
import { ApplicationForm } from '../components/applications/ApplicationForm'
import { ApplicationsEmpty, ApplicationsList } from '../components/applications/ApplicationsList'
import { MetricStrip } from '../components/applications/MetricStrip'
import { Toolbar, type SortOrder, type ViewMode } from '../components/applications/Toolbar'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Toaster } from '../components/ui/Toast'
import { applicationsToCsv } from '../lib/exportCsv'
import { statusTone } from '../lib/status'
import { useApplications } from '../lib/useApplications'
import { useFadeSwap } from '../lib/useFadeSwap'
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
  const [enteringIds, setEnteringIds] = useState<Set<string>>(() => new Set())
  const [leavingIds, setLeavingIds] = useState<Set<string>>(() => new Set())
  // One ref does both jobs: it guards against a double finish and keeps the
  // fallback timer for rows whose animationend never fires.
  const pendingLeaves = useRef(new Map<string, number>())
  const searchRef = useRef<HTMLInputElement>(null)
  const skeletonFading = useFadeSwap(loading)
  const toast = useToast()

  useEffect(() => {
    const timeouts = pendingLeaves.current
    return () => {
      for (const timeout of timeouts.values()) window.clearTimeout(timeout)
    }
  }, [])

  // "/" jumps to search, except while typing somewhere or while a dialog is
  // open — those contexts own the keystroke already.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return
      if (formState.open || deleteState.target) return
      event.preventDefault()
      searchRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [formState.open, deleteState.target])

  function changeView(next: ViewMode) {
    setView(next)
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
  }

  function changeFilter(next: Status | 'ALL') {
    setFilter(next)
    setEnteringIds(new Set())
  }

  function changeQuery(next: string) {
    setQuery(next)
    setEnteringIds(new Set())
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
    setEnteringIds((prev) => new Set(prev).add(created.id))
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

  function finishEnter(id: string) {
    setEnteringIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }

  function finishLeave(id: string) {
    const timeout = pendingLeaves.current.get(id)
    if (timeout === undefined) return
    window.clearTimeout(timeout)
    pendingLeaves.current.delete(id)
    setLeavingIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    setEnteringIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    setApps((prev) => prev.filter((a) => a.id !== id))
    toast.success('Lamaran dihapus')
  }

  async function confirmDelete() {
    const target = deleteState.target
    if (!target) return

    setDeleteState((prev) => ({ ...prev, error: '', busy: true }))
    try {
      await api.remove(target.id)
      setLeavingIds((prev) => new Set(prev).add(target.id))
      // If animationend never fires (background tab, reduced motion edge case),
      // still remove the row rather than leaving an undeletable ghost.
      const timeout = window.setTimeout(() => finishLeave(target.id), 160)
      pendingLeaves.current.set(target.id, timeout)
      setDeleteState({ target: null, error: '', busy: false })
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

  /** Downloads exactly what is on screen: the filtered, sorted rows. */
  function exportVisible() {
    const csv = '\uFEFF' + applicationsToCsv(visible)
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `lamaran-${stamp}.csv`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success(`${visible.length} lamaran diekspor`)
  }

  // One card skeleton serves both view modes; the table mode adds its own
  // row skeleton above md, where the real table replaces the cards.
  const cardSkeleton = (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex h-44 flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5"
        >
          <div className="flex items-start gap-3">
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-[var(--radius-control)] bg-sunken" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 animate-pulse rounded bg-sunken" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-sunken" />
            </div>
          </div>
          <div className="h-3 w-full animate-pulse rounded bg-sunken" />
          <div className="mt-auto flex items-center justify-between pt-1">
            <div className="h-10 w-24 animate-pulse rounded-[var(--radius-control)] bg-sunken" />
            <div className="h-10 w-24 animate-pulse rounded-[var(--radius-control)] bg-sunken" />
          </div>
        </div>
      ))}
    </div>
  )

  const tableSkeleton = (
    <div className="hidden overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface md:block">
      <div className="h-11 bg-sunken/70" />
      <div className="divide-y divide-line">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex h-16 items-center gap-3 px-4">
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-[var(--radius-control)] bg-sunken" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-1/2 animate-pulse rounded bg-sunken" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-sunken" />
            </div>
            <div className="hidden h-3 w-20 animate-pulse rounded bg-sunken lg:block" />
            <div className="h-8 w-24 shrink-0 animate-pulse rounded-[var(--radius-control)] bg-sunken" />
            <div className="flex shrink-0 items-center">
              <div className="h-10 w-10 animate-pulse rounded-[var(--radius-control)] bg-sunken" />
              <div className="h-10 w-10 animate-pulse rounded-[var(--radius-control)] bg-sunken" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">Lamaran</h1>
          {/* Counts live in the MetricStrip below; repeating them here made
              the header argue with the strip underneath it. */}
          <p className="mt-1 text-sm text-ink-secondary">
            Kelola semua lamaran dan perbarui statusnya di satu daftar.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={visible.length === 0}
            onClick={exportVisible}
            aria-label="Ekspor lamaran yang terlihat sebagai CSV"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Ekspor
          </Button>
          <Button type="button" onClick={() => openForm()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah lamaran
          </Button>
        </div>
      </header>

      <div className="fade-swap">
        {(loading || skeletonFading) && (
          <div
            aria-busy="true"
            aria-label="Memuat ringkasan lamaran"
            className={`h-[189px] rounded-[var(--radius-panel)] border border-line bg-surface sm:h-[104px] ${
              skeletonFading ? 'fade-swap-out' : 'animate-pulse'
            }`}
          />
        )}
        {!loading && (
          <section
            aria-label="Ringkasan lamaran"
            className={skeletonFading ? 'fade-swap-in' : ''}
          >
            <MetricStrip
              metrics={[
                { label: 'Total', value: counts.ALL },
                { label: 'Interview', value: counts.INTERVIEW, tone: 'INTERVIEW' },
                { label: 'Offer', value: counts.OFFER, tone: 'OFFER' },
                { label: 'Rejected', value: counts.REJECTED, tone: 'REJECTED' },
              ]}
            />
          </section>
        )}
      </div>

      {!loading && !loadFailed && (
        <Toolbar
          query={query}
          onQuery={changeQuery}
          searchRef={searchRef}
          filter={filter}
          onFilter={changeFilter}
          sort={sort}
          onSort={setSort}
          view={view}
          onView={changeView}
          counts={counts}
        />
      )}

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

      <div className="fade-swap">
        {(loading || skeletonFading) && (
          <div aria-busy="true" className={skeletonFading ? 'fade-swap-out' : ''}>
            {view === 'table' ? (
              <>
                {tableSkeleton}
                <div className="md:hidden">{cardSkeleton}</div>
              </>
            ) : (
              cardSkeleton
            )}
          </div>
        )}
        {!loading && !loadFailed && (
          <div className={skeletonFading ? 'fade-swap-in' : ''}>
            <div key={filter} className="animate-filter">
              {visible.length === 0 ? (
                <ApplicationsEmpty
                  empty={apps.length === 0}
                  onAdd={() => openForm()}
                  onReset={() => {
                    changeQuery('')
                    changeFilter('ALL')
                  }}
                />
              ) : (
                <ApplicationsList
                  apps={visible}
                  view={view}
                  enteringIds={enteringIds}
                  leavingIds={leavingIds}
                  onEnterEnd={finishEnter}
                  onLeaveEnd={finishLeave}
                  onStatus={setStatus}
                  onEdit={openForm}
                  onDelete={(target) => setDeleteState({ target, error: '', busy: false })}
                />
              )}
            </div>
          </div>
        )}
      </div>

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
      <Toaster toasts={toast.toasts} onDismiss={toast.dismiss} onHold={toast.hold} />
    </div>
  )
}
