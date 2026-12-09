import { useEffect, useId, useRef } from 'react'
import { Button } from './Button'

type Props = {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  error?: string
  busy?: boolean
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  error,
  busy = false,
  onConfirm,
  onCancel,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function requestCancel() {
    if (!busy) dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        if (busy) e.preventDefault()
      }}
      onClose={onCancel}
      onClick={(e) => {
        if (e.target === dialogRef.current) requestCancel()
      }}
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="m-auto w-[calc(100vw-2rem)] max-w-[420px] rounded-[var(--radius-panel)] border border-line bg-surface p-6 text-ink shadow-[var(--shadow-overlay)] backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
    >
      <p className="mono-label text-ink-muted">konfirmasi</p>
      <h2 id={titleId} className="mt-2 text-[18px] font-semibold leading-7 text-ink">
        {title}
      </h2>
      <p id={descId} className="mt-2 text-sm leading-relaxed text-ink-secondary">
        {description}
      </p>
      {error && (
        <p
          role="alert"
          className="mt-3 rounded-[var(--radius-control)] bg-rejected-surface px-3 py-2 text-[13px] text-rejected"
        >
          {error}
        </p>
      )}
      <div className="mt-6 flex gap-2 border-t border-line pt-4">
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={requestCancel}
          className="flex-1"
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={busy}
          onClick={() => void onConfirm()}
          className="flex-1"
        >
          {busy ? 'Menghapus…' : confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
