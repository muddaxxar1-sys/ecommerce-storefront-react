import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { catalog, findProduct } from '../lib/catalog.ts'
import { readStorage, writeStorage } from '../lib/storage.ts'
import { WishlistContext } from '../state.ts'

const STORAGE_KEY = 'halden.wishlist.v1'

function isIdList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function sanitize(ids: string[]) {
  return [...new Set(ids.filter((id) => findProduct(catalog, id)))]
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => sanitize(readStorage(STORAGE_KEY, [], isIdList)))
  const [message, setMessage] = useState('')

  useEffect(() => {
    writeStorage(STORAGE_KEY, ids)
  }, [ids])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setIds(sanitize(readStorage(STORAGE_KEY, [], isIdList)))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (!message) return
    const timeout = window.setTimeout(() => setMessage(''), 4000)
    return () => window.clearTimeout(timeout)
  }, [message])

  const has = useCallback((productId: string) => ids.includes(productId), [ids])

  const toggle = useCallback((productId: string) => {
    const product = findProduct(catalog, productId)
    const saved = ids.includes(productId)
    setIds((current) =>
      current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId],
    )
    if (product) {
      setMessage(saved ? `Removed ${product.name} from the wishlist.` : `Saved ${product.name} to the wishlist.`)
    }
  }, [ids])

  const value = useMemo(() => ({ ids, message, has, toggle }), [ids, message, has, toggle])

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}
