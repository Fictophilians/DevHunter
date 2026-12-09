import { useEffect, useRef } from 'react'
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
  onPause,
  onResume,
}: {
  toasts: Toast[]
  onDismiss: (id: number) => void
  onPause: (id: number) => void
  onResume: (id: number) => void
}) {
  const hovered = useRef(new Set<number>())
  const focused = useRef(new Set<number>())

  useEffect(() => {
    const active = new Set(toasts.map((t) => t.id))
    for (const id of hovered.current) if (!active.has(id)) hovered.current.delete(id)
    for (const id of focused.current) if (!active.has(id)) focused.current.delete(id)
  }, [toasts])

  function sync(id: number) {
    if (hovered.current.has(id) || focused.current.has(id)) onPause(id)
    else onResume(id)
  }

  return (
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
            onMouseEnter={() => {
              hovered.current.add(t.id)
              sync(t.id)
            }}
            onMouseLeave={(e) => {
              if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
              hovered.current.delete(t.id)
              sync(t.id)
            }}
            onFocusCapture={() => {
              focused.current.add(t.id)
              sync(t.id)
            }}
            onBlurCapture={(e) => {
              if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
              focused.current.delete(t.id)
              sync(t.id)
            }}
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
              className="shrink-0 rounded-[var(--radius-control)] p-0.5 text-ink-muted transition-ui hover:bg-sunken hover:text-ink-secondary"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
