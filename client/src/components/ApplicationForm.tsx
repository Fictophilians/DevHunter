import { useState } from 'react'
import { X } from 'lucide-react'
import { STATUSES, type NewApplication, type Status } from '../api'

type Props = {
  open: boolean
  onClose: () => void
  onSubmit: (body: NewApplication) => Promise<void>
}

export function ApplicationForm({ open, onClose, onSubmit }: Props) {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState<Status>('APPLIED')
  const [link, setLink] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!open) return null

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSubmit({
        company,
        role,
        status,
        link: link || undefined,
        notes: notes || undefined,
      })
      setCompany('')
      setRole('')
      setStatus('APPLIED')
      setLink('')
      setNotes('')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-100">New application</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-slate-500 hover:text-slate-300">
            <X className="h-5 w-5" />
          </button>
        </div>

        <Field label="Company">
          <input required value={company} onChange={(e) => setCompany(e.target.value)} className={input} />
        </Field>
        <Field label="Role">
          <input required value={role} onChange={(e) => setRole(e.target.value)} className={input} />
        </Field>
        <Field label="Status">
          <select value={status} onChange={(e) => setStatus(e.target.value as Status)} className={input}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Job link (optional)">
          <input type="url" value={link} onChange={(e) => setLink(e.target.value)} className={input} />
        </Field>
        <Field label="Notes (optional)">
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={input} />
        </Field>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-2.5 text-sm font-medium text-white transition"
        >
          {busy ? 'Saving…' : 'Add application'}
        </button>
      </form>
    </div>
  )
}

const input =
  'w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs text-slate-400">{label}</span>
      {children}
    </label>
  )
}
