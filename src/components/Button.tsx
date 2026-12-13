import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cx } from '../lib/cx.ts'

const variants = {
  primary: 'bg-ink text-foam hover:bg-clay',
  secondary: 'border border-ink bg-transparent text-ink hover:bg-ink hover:text-foam',
  quiet: 'border border-transparent px-0 text-ink underline decoration-line underline-offset-4 hover:decoration-clay',
} as const

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 px-5 text-sm font-medium tracking-wide transition disabled:cursor-not-allowed disabled:opacity-40'

type Variant = keyof typeof variants

export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={cx(base, variants[variant], className)} {...props} />
}

export function ButtonLink({
  variant = 'primary',
  className,
  ...props
}: LinkProps & { variant?: Variant }) {
  return <Link className={cx(base, variants[variant], className)} {...props} />
}
