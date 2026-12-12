import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { STATUSES, type Application, type NewApplication, type Status } from '../../lib/api'
import { focusFirstInvalid } from '../../lib/focusFirstInvalid'
import { statusTone } from '../../lib/status'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { Input, Select, Textarea } from '../ui/Input'
import { CompanyAvatar } from './CompanyAvatar'
import { StatusBadge } from './StatusBadge'

type Props = {
  open: boolean
  initialValue?: Application | null
  onClose: () => void
  onSubmit: (body: NewApplication) => Promise<void>
}

type Errors = { company?: string; role?: string; link?: string; appliedAt?: string }

function isValidHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

function toDateInputValue(dateLike: string | Date): string {
  const d = typeof dateLike === 'string' ? new Date(dateLike) : dateLike
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function toLocalNoonIso(dateStr: string): string | undefined {
  const [y, m, day] = dateStr.split('-').map(Number)
  if (!y || !m || !day) return undefined
  const d = new Date(y, m - 1, day, 12)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
}

export function ApplicationForm({ open, initialValue, onClose, onSubmit }: Props) {
  const isEdit = Boolean(initialValue)
  const [defaultDate] = useState(() =>
    initialValue ? toDateInputValue(initialValue.appliedAt) : toDateInputValue(new Date()),
  )

  const dialogRef = useRef<HTMLDialogElement>(null)
  const [company, setCompany] = useState(initialValue?.company ?? '')
  const [role, setRole] = useState(initialValue?.role ?? '')
  const [status, setStatus] = useState<Status>(initialValue?.status ?? 'APPLIED')
  const [appliedAt, setAppliedAt] = useState(defaultDate)
  const [link, setLink] = useState(initialValue?.link ?? '')
  const [notes, setNotes] = useState(initialValue?.notes ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  // <dialog> gives us Esc, focus trapping and ::backdrop for free. Opening
  // focuses the first field explicitly: the natural starting point would be
  // the close button, which is the first focusable element in the header.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      dialog.querySelector<HTMLInputElement>('input')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  function clearError(field: keyof Errors) {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function requestClose() {
    if (!busy) dialogRef.current?.close()
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (busy) return

    const trimmedCompany = company.trim()
    const trimmedRole = role.trim()
    const trimmedLink = link.trim()
    const trimmedNotes = notes.trim()
    const parsedDate = appliedAt ? toLocalNoonIso(appliedAt) : undefined

    const next: Errors = {}
    if (!trimmedCompany) next.company = 'Nama perusahaan wajib diisi.'
    if (!trimmedRole) next.role = 'Posisi wajib diisi.'
    if (!parsedDate) next.appliedAt = 'Tanggal lamar tidak valid.'
    if (trimmedLink && !isValidHttpUrl(trimmedLink)) {
      next.link = 'Link harus berupa URL http:// atau https:// yang valid.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) {
      focusFirstInvalid(event.currentTarget)
      return
    }

    setBusy(true)
    setFormError('')
    try {
      await onSubmit({
        company: trimmedCompany,
        role: trimmedRole,
        status,
        appliedAt: appliedAt !== defaultDate ? parsedDate : undefined,
        link: trimmedLink || null,
        notes: trimmedNotes || null,
      })
      dialogRef.current?.close()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan lamaran.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        if (busy) e.preventDefault()
      }}
      onClose={onClose}
      onClick={(e) => {
        // Clicking the backdrop (the dialog element itself) dismisses.
        if (e.target === dialogRef.current) requestClose()
      }}
      aria-labelledby="application-form-title"
      className="dialog-surface m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[480px] overflow-y-auto rounded-[var(--radius-panel)] border border-line bg-surface p-6 text-ink shadow-[var(--shadow-overlay)]"
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="mono-label text-ink-muted">formulir</p>
            <h2
              id="application-form-title"
              className="mt-1.5 text-[18px] font-semibold leading-7 text-ink"
            >
              {isEdit ? 'Edit lamaran' : 'Lamaran baru'}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={requestClose}
            aria-label="Tutup dialog"
            className="-mr-2 -mt-2 inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] text-ink-muted transition-ui hover:bg-sunken hover:text-ink-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Visual mirror of the fields below; hidden from AT so typing does
            not announce itself twice. It exists so the saved card is never a
            surprise. */}
        <div
          aria-hidden="true"
          className="flex items-center gap-3 rounded-[var(--radius-control)] border border-line bg-sunken/50 px-3 py-2.5"
        >
          <CompanyAvatar name={company} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ink">
              {role.trim() || 'Posisi lamaran'}
            </p>
            <p className="truncate text-[11px] text-ink-muted">
              {company.trim() || 'Perusahaan'}
            </p>
          </div>
          <StatusBadge status={status} />
        </div>

        <Field label="Perusahaan" required error={errors.company}>
          {({ id, describedBy }) => (
            <Input
              id={id}
              required
              aria-required="true"
              aria-describedby={describedBy}
              invalid={Boolean(errors.company)}
              value={company}
              onChange={(e) => {
                setCompany(e.target.value)
                clearError('company')
              }}
              autoComplete="organization"
            />
          )}
        </Field>

        <Field label="Posisi" required error={errors.role}>
          {({ id, describedBy }) => (
            <Input
              id={id}
              required
              aria-required="true"
              aria-describedby={describedBy}
              invalid={Boolean(errors.role)}
              value={role}
              onChange={(e) => {
                setRole(e.target.value)
                clearError('role')
              }}
              autoComplete="off"
            />
          )}
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Status">
            {({ id }) => (
              <Select id={id} value={status} onChange={(e) => setStatus(e.target.value as Status)}>
                {STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {statusTone[value].label}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label="Tanggal lamar" required error={errors.appliedAt}>
            {({ id, describedBy }) => (
              <Input
                id={id}
                type="date"
                required
                aria-required="true"
                aria-describedby={describedBy}
                invalid={Boolean(errors.appliedAt)}
                value={appliedAt}
                onChange={(e) => {
                  setAppliedAt(e.target.value)
                  clearError('appliedAt')
                }}
              />
            )}
          </Field>
        </div>

        <Field
          label="Link lowongan"
          hint="Opsional. Harus diawali http:// atau https://"
          error={errors.link}
        >
          {({ id, describedBy }) => (
            <Input
              id={id}
              type="url"
              inputMode="url"
              placeholder="https://"
              aria-describedby={describedBy}
              invalid={Boolean(errors.link)}
              value={link}
              onChange={(e) => {
                setLink(e.target.value)
                clearError('link')
              }}
            />
          )}
        </Field>

        <Field label="Catatan" hint="Opsional">
          {({ id, describedBy }) => (
            <Textarea
              id={id}
              rows={3}
              aria-describedby={describedBy}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          )}
        </Field>

        {formError && (
          <p
            role="alert"
            className="rounded-[var(--radius-control)] bg-rejected-surface px-3 py-2 text-[13px] text-rejected"
          >
            {formError}
          </p>
        )}

        <div className="sticky bottom-0 flex gap-2 border-t border-line bg-surface pb-1 pt-4">
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={requestClose}
            className="flex-1"
          >
            Batal
          </Button>
          <Button type="submit" disabled={busy} className="flex-1">
            {busy ? 'Menyimpan…' : isEdit ? 'Simpan perubahan' : 'Simpan'}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
