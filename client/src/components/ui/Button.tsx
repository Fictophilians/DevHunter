import type { ButtonHTMLAttributes } from 'react'
import { buttonClass } from '../../lib/button'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'destructive'
  size?: 'default' | 'small'
}

export function Button({ variant = 'primary', size = 'default', className = '', ...rest }: Props) {
  return <button className={buttonClass(variant, size, className)} {...rest} />
}
