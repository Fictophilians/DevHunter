/**
 * Logo — "bidik" mark from design.md §9.1.
 * Four viewfinder corners imply a "D"; the centre dot is the single brand
 * colour in the product. Corners inherit currentColor so the mark works on
 * light and dark.
 */
type Props = {
  size?: number
  /** Render the centre dot in the brand colour. */
  accent?: boolean
  className?: string
}

export function LogoMark({ size = 28, accent = true, className = '' }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M9 3H6a3 3 0 0 0-3 3v3M15 3h3a3 3 0 0 1 3 3v3M9 21H6a3 3 0 0 1-3-3v-3M15 21h3a3 3 0 0 0 3-3v-3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
      <circle cx="12" cy="12" r="1.8" fill={accent ? 'var(--color-brand)' : 'currentColor'} />
    </svg>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={28} className="text-ink" />
      <span className="text-lg font-bold tracking-[-0.02em] text-ink">DevHunter</span>
    </span>
  )
}
