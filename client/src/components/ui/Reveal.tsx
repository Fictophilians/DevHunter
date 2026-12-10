import type { ReactNode } from 'react'
import { useReveal } from '../../lib/useReveal'

type Props = {
  children: ReactNode
  className?: string
}

/**
 * A container that fades in once, the first time it is seen. It renders a
 * single element, so the classes it is given stay on the content wrapper.
 */
export function Reveal({ children, className = '' }: Props) {
  const ref = useReveal<HTMLDivElement>()

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}
