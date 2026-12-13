import { EmptyState } from '../components/EmptyState.tsx'
import { Shell } from '../components/Shell.tsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'

export function NotFoundPage() {
  useDocumentTitle('Page not found — Halden')

  return (
    <Shell className="py-20">
      <EmptyState
        title="This page is not in the catalog"
        body="The address does not match a room in the shop. The collection is still on the shop page."
        action={{ to: '/', label: 'Back home' }}
      />
    </Shell>
  )
}
