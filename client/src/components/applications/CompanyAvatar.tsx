type Props = {
  name: string
  size?: 'sm' | 'md'
  className?: string
}

const sizes = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-9 w-9 text-xs',
} as const

// Common legal entity prefixes are stripped only when followed by the brand name.
const LEGAL_PREFIX =
  /^(?:(?:pt|cv|ud|pd|fa|po|yayasan|koperasi|perum|perusd|inc|corp|llc|ltd|co)(?:\.\s*|\s+))+/i

function companyInitial(name: string): string {
  let clean = name.trim().replace(/^[^\p{L}\p{N}]+/u, '')
  const withoutPrefix = clean.replace(LEGAL_PREFIX, '').replace(/^[^\p{L}\p{N}]+/u, '')
  if (withoutPrefix.length > 0) clean = withoutPrefix
  const ch = clean.charAt(0)
  return ch ? ch.toUpperCase() : '?'
}

/**
 * Company initial in a neutral tile. Deliberately one colour: status hues are
 * the only colour in the product, so an avatar must never imply a status.
 */
export function CompanyAvatar({ name, size = 'md', className = '' }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`mono-label flex shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-line bg-sunken text-ink-secondary ${sizes[size]} ${className}`}
    >
      {companyInitial(name)}
    </span>
  )
}
