import { ButtonLink } from './Button.tsx'

type Props = {
  title: string
  body: string
  action?: { to: string; label: string }
}

export function EmptyState({ title, body, action }: Props) {
  return (
    <div className="mx-auto max-w-lg border border-line bg-foam px-6 py-16 text-center">
      <svg aria-hidden="true" viewBox="0 0 80 64" className="mx-auto h-16 w-20 text-ink">
        <path
          d="M8 28h10l6-16h32l6 16h10v24H8V28z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M28 40h24" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <h2 className="mt-6 font-serif text-4xl">{title}</h2>
      <p className="mt-3 text-muted">{body}</p>
      {action ? (
        <ButtonLink to={action.to} className="mt-8">
          {action.label}
        </ButtonLink>
      ) : null}
    </div>
  )
}
