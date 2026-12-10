import { useEffect, useRef } from 'react'

/*
 * Content must never depend on JavaScript to be readable. The hiding rule in
 * index.css is scoped to .js-reveal, and that class is only set here, at module
 * load — before React paints. If the bundle fails to load, nothing is hidden.
 */
if (typeof document !== 'undefined') {
  document.documentElement.classList.add('js-reveal')
}

/** How far into the fold an element must reach before it counts as seen. */
const FOLD = 0.88

/**
 * Reveals an element the first time its top edge reaches the fold.
 *
 * A plain rect check on scroll rather than IntersectionObserver or a scroll
 * timeline: both map progress to a callback or a position that some engines and
 * headless Chrome never deliver, which would leave the section invisible
 * forever. Reading a rect is a pure function of scroll position, so it cannot
 * get stuck, and it needs no animation frame — an animation frame is exactly
 * what a hidden tab stops delivering.
 *
 * The listener detaches the moment the element is revealed, so at most a few
 * readings happen per scroll, and only until the section has been seen.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const stop = () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }

    const reveal = () => {
      stop()
      element.classList.add('is-revealed')
    }

    const check = () => {
      if (element.getBoundingClientRect().top <= window.innerHeight * FOLD) reveal()
    }

    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    check()

    return stop
  }, [])

  return ref
}
