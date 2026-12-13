type IconProps = {
  className?: string
}

function base(className?: string) {
  return className ?? 'size-5'
}

export function IconMenu({ className }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 7h16M4 12h16M4 17h12" />
    </svg>
  )
}

export function IconClose({ className }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function IconBag({ className }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 8h12l-1 12H7L6 8z" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" />
    </svg>
  )
}

export function IconHeart({ filled = false, className }: IconProps & { filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={base(className)}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" strokeLinejoin="round" />
    </svg>
  )
}

export function IconSearch({ className }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="6" />
      <path d="M16 16l4 4" />
    </svg>
  )
}

export function IconPlus({ className }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function IconMinus({ className }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={base(className)} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M5 12h14" />
    </svg>
  )
}
