import { useEffect, useState } from 'react'

const SWAP_MS = 150 // --duration-swap

/**
 * Keeps the skeleton painted for one short cross-fade after loading ends.
 * Both layers occupy the same grid cell, so nothing shifts when they swap.
 */
export function useFadeSwap(loading: boolean) {
  const [wasLoading, setWasLoading] = useState(loading)
  const [showOld, setShowOld] = useState(false)

  if (wasLoading !== loading) {
    setWasLoading(loading)
    if (!loading) setShowOld(true)
  }

  useEffect(() => {
    if (!showOld) return
    const timer = window.setTimeout(() => setShowOld(false), SWAP_MS)
    return () => window.clearTimeout(timer)
  }, [showOld])

  return showOld
}
