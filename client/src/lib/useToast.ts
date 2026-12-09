import { useCallback, useEffect, useRef, useState } from 'react'
import type { Toast, ToastKind } from '../components/ui/Toast'

const DURATION = 5000
const EXIT = 140

type Timer = { timeout: number; remaining: number; startedAt: number }

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const seq = useRef(0)
  const timers = useRef(new Map<number, Timer>())
  const leaving = useRef(new Set<number>())

  const clear = useCallback((id: number) => {
    const timer = timers.current.get(id)
    if (timer) window.clearTimeout(timer.timeout)
  }, [])

  const dismiss = useCallback(
    (id: number) => {
      if (leaving.current.has(id)) return
      leaving.current.add(id)
      clear(id)
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
      const timeout = window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
        timers.current.delete(id)
        leaving.current.delete(id)
      }, EXIT)
      timers.current.set(id, { timeout, remaining: 0, startedAt: 0 })
    },
    [clear],
  )

  const arm = useCallback(
    (id: number, remaining: number) => {
      clear(id)
      const startedAt = Date.now()
      const timeout = window.setTimeout(() => dismiss(id), remaining)
      timers.current.set(id, { timeout, remaining, startedAt })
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

  const pause = useCallback(
    (id: number) => {
      const timer = timers.current.get(id)
      if (!timer || leaving.current.has(id) || timer.timeout === 0) return
      const remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt))
      window.clearTimeout(timer.timeout)
      timers.current.set(id, { ...timer, timeout: 0, remaining, startedAt: 0 })
      if (remaining === 0) dismiss(id)
    },
    [dismiss],
  )

  const resume = useCallback(
    (id: number) => {
      const timer = timers.current.get(id)
      if (!timer || leaving.current.has(id) || timer.timeout !== 0) return
      if (timer.remaining > 0) arm(id, timer.remaining)
      else dismiss(id)
    },
    [arm, dismiss],
  )

  useEffect(
    () => () => {
      for (const timer of timers.current.values()) window.clearTimeout(timer.timeout)
    },
    [],
  )

  return {
    toasts,
    dismiss,
    pause,
    resume,
    success: (m: string) => push('success', m),
    error: (m: string) => push('error', m),
  }
}
