import type { SyntheticEvent } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, X, XCircle } from 'lucide-react'

export type ToastKind = 'success' | 'error'
export type Toast = { id: number; kind: ToastKind; message: string; leaving?: boolean }

const tone: Record<ToastKind, { icon: typeof CheckCircle2; color: string; border: string }> = {
  success: { icon: CheckCircle2, color: 'text-offer', border: 'border-l-offer-dot' },
  error: { icon: XCircle, color: 'text-rejected', border: 'border-l-rejected-dot' },
}

export function Toaster({
  toasts,
  onDismiss,
  onHold,
}: {
  toasts: Toast[]
  onDismiss: (id: number) => void
  onHold: (id: number, held: boolean) => void
}) {
  // CSS pseudo-classes already know whether the pointer or focus is still
  // inside, so leaving one while the other remains cannot resume the timer.
  function release(e: SyntheticEvent<HTMLDivElement>, id: number) {
    const el = e.currentTarget
    onHold(id, el.matches(':hover') || el.matches(':focus-within'))
  }

  const content = (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 right-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2 md:bottom-6 md:right-6"
    >
      {toasts.map((t) => {
        const { icon: Icon, color, border } = tone[t.kind]
        return (
          <div
            key={t.id}
            data-state={t.leaving ? 'leaving' : 'visible'}
            onMouseEnter={() => onHold(t.id, true)}
            onMouseLeave={(e) => release(e, t.id)}
            onFocusCapture={() => onHold(t.id, true)}
            onBlurCapture={(e) => release(e, t.id)}
            onClick={() => onDismiss(t.id)}
            className={`toast-surface flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-card)] border border-line ${border} border-l-[3px] bg-surface px-4 py-3 shadow-[var(--shadow-pop)]`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${color}`} aria-hidden="true" />
            <p className="flex-1 text-[13px] leading-5 text-ink">{t.message}</p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onDismiss(t.id)
              }}
              aria-label="Tutup notifikasi"
              className="-my-1.5 -mr-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-ink-muted transition-ui hover:bg-sunken hover:text-ink-secondary"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )

  return typeof document === 'undefined' ? content : createPortal(content, document.body)
}
