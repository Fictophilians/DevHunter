import { useEffect, useMemo, useState } from 'react'
import { Briefcase, Plus, Search } from 'lucide-react'
import { api, STATUSES, type Application, type NewApplication, type Status } from './api'
import { ApplicationCard } from './components/ApplicationCard'
import { ApplicationForm } from './components/ApplicationForm'
import { Toaster } from './components/Toast'
import { useToast } from './lib/useToast'

export default function App() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [formSeq, setFormSeq] = useState(0)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Status | 'ALL'>('ALL')
  const toast = useToast()

  useEffect(() => {
    api
      .list()
      .then(setApps)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  async function create(body: NewApplication) {
    setError('')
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
      toast.success(`Status → ${status}`)
    } catch (err) {
      setApps((prev) => prev.map((a) => (a.id === id ? previous : a)))
      const message = err instanceof Error ? err.message : 'Gagal mengubah status'
      setError(message)
      toast.error(message)
    }
  }

  async function remove(id: string) {
    const target = apps.find((a) => a.id === id)
    if (!target) return
    if (!window.confirm(`Hapus lamaran ${target.role} di ${target.company}?`)) return

    setError('')
    try {
      await api.remove(id)
      setApps((prev) => prev.filter((a) => a.id !== id))
      toast.success('Lamaran dihapus')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus lamaran'
      setError(message)
      toast.error(message)
    }
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return apps.filter(
      (a) =>
        (filter === 'ALL' || a.status === filter) &&
        (!q || a.company.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)),
    )
  }, [apps, query, filter])

  const counts = useMemo(
    () => ({
      total: apps.length,
      interview: apps.filter((a) => a.status === 'INTERVIEW').length,
      offer: apps.filter((a) => a.status === 'OFFER').length,
      rejected: apps.filter((a) => a.status === 'REJECTED').length,
    }),
    [apps],
  )

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      <header className="border-b border-slate-800/80 backdrop-blur sticky top-0 z-10 bg-slate-950/80">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight">DevHunter</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setFormSeq((s) => s + 1)
              setFormOpen(true)
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-sm font-medium transition"
          >
            <Plus className="h-4 w-4" /> Tambah lamaran
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            ['Total', counts.total, 'text-slate-200'],
            ['Interview', counts.interview, 'text-amber-400'],
            ['Offer', counts.offer, 'text-emerald-400'],
            ['Rejected', counts.rejected, 'text-rose-400'],
          ].map(([label, value, color]) => (
            <div key={String(label)} className="rounded-2xl bg-slate-900/60 border border-slate-800/70 p-4">
              <p className="text-xs text-slate-500">{label}</p>
              <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
            </div>
          ))}
        </section>

        <section className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari perusahaan atau posisi…"
              aria-label="Cari lamaran"
              className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Status | 'ALL')}
            aria-label="Filter berdasarkan status"
            className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="ALL">Semua status</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </section>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-400"
          >
            {error}
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 rounded-2xl bg-slate-900/60 border border-slate-800/70 animate-pulse" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 py-16 text-center">
            <p className="text-slate-400 text-sm">
              {apps.length === 0
                ? 'Belum ada lamaran. Tambahkan yang pertama.'
                : 'Tidak ada yang cocok dengan filter ini.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visible.map((app) => (
              <ApplicationCard key={app.id} app={app} onStatus={setStatus} onDelete={remove} />
            ))}
          </div>
        )}
      </main>

      <ApplicationForm
        key={formSeq}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={create}
      />
      <Toaster toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  )
}
