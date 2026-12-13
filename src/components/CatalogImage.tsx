import { useState } from 'react'
import { cx } from '../lib/cx.ts'

type Props = {
  src: string
  alt: string
  className?: string
  priority?: boolean
}

export function CatalogImage({ src, alt, className, priority = false }: Props) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        className={cx('grid place-items-center bg-paper-deep px-4 text-center text-sm text-muted', className)}
        role="img"
        aria-label={alt || 'Image unavailable'}
      >
        <span aria-hidden="true">Image unavailable</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailed(true)}
    />
  )
}
