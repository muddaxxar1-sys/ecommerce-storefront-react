import { useEffect, useState, type ReactNode } from 'react'
import { catalog } from '../lib/catalog.ts'
import { ProductsContext } from '../state.ts'

const LOAD_DELAY_MS = 700

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<typeof catalog | null>(null)

  useEffect(() => {
    // The catalog is bundled. The delay is here so the skeletons are visible
    // on a first visit, the way they would be while a shop API responded.
    const timeout = window.setTimeout(() => setProducts(catalog), LOAD_DELAY_MS)
    return () => window.clearTimeout(timeout)
  }, [])

  return (
    <ProductsContext.Provider value={{ products, loading: products === null }}>
      {children}
    </ProductsContext.Provider>
  )
}
