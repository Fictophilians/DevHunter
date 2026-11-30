import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { STATUSES, type NewApplication, type Status } from '../api'
import { statusTone } from '../lib/status'
import { Button } from './ui/Button'
import { Field } from './ui/Field'
import { Input, Select, Textarea } from './ui/Input'

type Props = {
  open: boolean
  onClose: () => void
  onSubmit: (body: NewApplication) => Promise<void>
}

type Errors = { company?: string; role?: string; link?: string }

function isValidHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

export function ApplicationForm({ open, onClose, onSubmit }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState<Status>('APPLIED')
  const [link, setLink] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  // <dialog> gives us Esc, focus trapping and ::backdrop for free.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function reset() {
    setCompany('')
    setRole('')
    setStatus('APPLIED')
    setLink('')
    setNotes('')
    setErrors({})
    setFormError('')
    setBusy(false)
  }

  function handleDialogClose() {
    reset()
    onClose()
  }

  function requestClose() {
    if (dialogRef.current?.open) {
      dialogRef.current.close()
    } else {
      handleDialogClose()
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()

    const trimmedCompany = company.trim()
    const trimmedRole = role.trim()
    const trimmedLink = link.trim()

    const next: Errors = {}
    if (!trimmedCompany) next.company = 'Nama perusahaan wajib diisi.'
    if (!trimmedRole) next.role = 'Posisi wajib diisi.'
    if (trimmedLink && !isValidHttpUrl(trimmedLink)) {
      next.link = 'Link harus berupa URL http:// atau https:// yang valid.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    setFormError('')
    try {
      await onSubmit({
        company: trimmedCompany,
        role: trimmedRole,
        status,
        link: trimmedLink || undefined,
        notes: notes.trim() || undefined,
      })
      requestClose()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan lamaran.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleDialogClose}
      onClick={(e) => {
        // Clicking the backdrop (the dialog element itself) dismisses.
        if (e.target === dialogRef.current) requestClose()
      }}
      aria-labelledby="application-form-title"
      className="m-auto w-[calc(100vw-2rem)] max-w-[480px] rounded-[var(--radius-panel)] border border-line bg-surface p-6 text-ink shadow-[var(--shadow-overlay)] backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="flex items-start justify-between gap-4">
          <h2 id="application-form-title" className="text-[18px] font-semibold leading-7 text-ink">
            Lamaran baru
          </h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Tutup dialog"
            className="-mr-1 -mt-1 rounded-[var(--radius-control)] p-1.5 text-ink-muted transition-colors duration-150 hover:bg-surface-muted hover:text-ink-secondary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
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
                if (errors.company) setErrors((prev) => ({ ...prev, company: undefined }))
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
                if (errors.role) setErrors((prev) => ({ ...prev, role: undefined }))
              }}
              autoComplete="off"
            />
          )}
        </Field>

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
                if (errors.link) setErrors((prev) => ({ ...prev, link: undefined }))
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

        <div className="flex gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={requestClose} className="flex-1">
            Batal
          </Button>
          <Button type="submit" disabled={busy} className="flex-1">
            {busy ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
