import { IconMinus, IconPlus } from './Icons.tsx'

type Props = {
  value: number
  onChange: (next: number) => void
  label: string
  min?: number
  max?: number
}

export function QuantityStepper({ value, onChange, label, min = 1, max = 12 }: Props) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center border border-line bg-foam">
      <button
        type="button"
        className="grid size-11 place-items-center disabled:opacity-40"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
      >
        <IconMinus />
      </button>
      <span className="min-w-8 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="grid size-11 place-items-center disabled:opacity-40"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
      >
        <IconPlus />
      </button>
    </div>
  )
}
