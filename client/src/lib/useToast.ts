import { useCallback, useEffect, useRef, useState } from 'react'
import type { Toast, ToastKind } from '../components/ui/Toast'

const DURATION = 5000
const EXIT = 140

type Timer = { id: number; remaining: number; startedAt: number }

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const seq = useRef(0)
  const timers = useRef(new Map<number, Timer>())

  const clear = useCallback((id: number) => {
    const timer = timers.current.get(id)
    if (timer?.id) window.clearTimeout(timer.id)
    if (timer) timer.id = 0
  }, [])

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    timers.current.delete(id)
  }, [])

  const dismiss = useCallback(
    (id: number) => {
      const timer = timers.current.get(id)
      if (!timer || timer.remaining < 0) return
      timer.remaining = -1 // leaving: ignore further holds
      clear(id)
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
      timer.id = window.setTimeout(() => remove(id), EXIT)
    },
    [clear, remove],
  )

  const arm = useCallback(
    (id: number, remaining: number) => {
      clear(id)
      timers.current.set(id, {
        id: window.setTimeout(() => dismiss(id), remaining),
        remaining,
        startedAt: Date.now(),
      })
    },
    [clear, dismiss],
  )

  const push = useCallback(
    (kind: ToastKind, message: string) => {
      const id = seq.current++
      setToasts((prev) => [...prev, { id, kind, message }])
      arm(id, DURATION)
    },
    [arm],
  )

  /** Held on hover or focus; resumes with the time that was left. */
  const hold = useCallback(
    (id: number, held: boolean) => {
      const timer = timers.current.get(id)
      if (!timer || timer.remaining < 0) return
      if (held && timer.id) {
        const remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt))
        clear(id)
        timer.remaining = remaining
        if (remaining === 0) dismiss(id)
      } else if (!held && !timer.id && timer.remaining > 0) {
        arm(id, timer.remaining)
      }
    },
    [arm, clear, dismiss],
  )

  useEffect(
    () => () => {
      for (const timer of timers.current.values()) if (timer.id) window.clearTimeout(timer.id)
    },
    [],
  )

  return {
    toasts,
    dismiss,
    hold,
    success: (m: string) => push('success', m),
    error: (m: string) => push('error', m),
  }
}
