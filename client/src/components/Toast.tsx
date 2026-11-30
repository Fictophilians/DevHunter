import { CheckCircle2, XCircle, X } from 'lucide-react'

export type ToastKind = 'success' | 'error'
export type Toast = { id: number; kind: ToastKind; message: string }

const tone: Record<ToastKind, { icon: typeof CheckCircle2; color: string; border: string }> = {
  success: { icon: CheckCircle2, color: 'text-emerald-400', border: 'border-l-emerald-500' },
  error: { icon: XCircle, color: 'text-rose-400', border: 'border-l-rose-500' },
}

export function Toaster({
  toasts,
  onDismiss,
}: {
  toasts: Toast[]
  onDismiss: (id: number) => void
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex w-[min(360px,calc(100vw-3rem))] flex-col gap-2"
    >
      {toasts.map((t) => {
        const { icon: Icon, color, border } = tone[t.kind]
        return (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-xl border border-slate-800 ${border} border-l-[3px] bg-slate-900 px-4 py-3 shadow-lg shadow-black/30`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${color}`} />
            <p className="flex-1 text-[13px] leading-5 text-slate-200">{t.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="shrink-0 text-slate-500 transition hover:text-slate-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
