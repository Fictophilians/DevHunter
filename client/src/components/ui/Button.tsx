import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'destructive'
type Size = 'default' | 'small'

const base =
  'inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50'

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary:
    'bg-surface text-ink-secondary border border-line-strong hover:bg-surface-muted',
  ghost: 'text-ink-muted hover:bg-surface-muted hover:text-ink-secondary',
  danger: 'text-ink-muted hover:bg-rejected-surface hover:text-rejected',
  destructive: 'bg-rejected text-white hover:bg-rejected/90',
}

const sizes: Record<Size, string> = {
  default: 'h-10 px-4 text-sm',
  small: 'h-8 px-3 text-[13px]',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
}

export function Button({ variant = 'primary', size = 'default', className = '', ...rest }: Props) {
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest} />
  )
}
