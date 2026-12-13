import { formatMoney } from '../lib/money.ts'

type Props = {
  value: number
  compareAt?: number
  from?: boolean
  className?: string
}

export function Price({ value, compareAt, from = false, className }: Props) {
  const showCompare = compareAt !== undefined && compareAt > value
  return (
    <p className={className ?? 'text-sm tabular-nums'}>
      {from ? <span className="text-muted">From </span> : null}
      <span>{formatMoney(value)}</span>
      {showCompare ? (
        <>
          <span className="sr-only">, was </span>
          <span className="ml-2 text-muted line-through">{formatMoney(compareAt)}</span>
        </>
      ) : null}
    </p>
  )
}
