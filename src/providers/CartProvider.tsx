import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { catalog, findProduct, findVariant } from '../lib/catalog.ts'
import { readStorage, writeStorage } from '../lib/storage.ts'
import { CartContext } from '../state.ts'
import type { CartLine } from '../types.ts'

const STORAGE_KEY = 'halden.cart.v1'
const MAX_QUANTITY = 12

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== 'object') return false
  const line = value as Partial<CartLine>
  return (
    typeof line.productId === 'string' &&
    typeof line.variantId === 'string' &&
    typeof line.quantity === 'number' &&
    Number.isFinite(line.quantity)
  )
}

function isCart(value: unknown): value is CartLine[] {
  return Array.isArray(value) && value.every(isCartLine)
}

function sanitize(lines: CartLine[]) {
  return lines
    .map((line) => ({
      ...line,
      quantity: Math.min(MAX_QUANTITY, Math.max(1, Math.round(line.quantity))),
    }))
    .filter((line) => {
      const product = findProduct(catalog, line.productId)
      return product ? Boolean(findVariant(product, line.variantId)) : false
    })
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => sanitize(readStorage(STORAGE_KEY, [], isCart)))
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    writeStorage(STORAGE_KEY, lines)
  }, [lines])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setLines(sanitize(readStorage(STORAGE_KEY, [], isCart)))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (!message) return
    const timeout = window.setTimeout(() => setMessage(''), 4000)
    return () => window.clearTimeout(timeout)
  }, [message])

  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const addItem = useCallback((productId: string, variantId: string, quantity = 1) => {
    const product = findProduct(catalog, productId)
    const variant = product ? findVariant(product, variantId) : undefined
    if (!product || !variant) return

    setLines((current) => {
      const next = current.map((line) => ({ ...line }))
      const index = next.findIndex((line) => line.productId === productId && line.variantId === variantId)
      const amount = Math.max(1, quantity)
      if (index >= 0) {
        const existing = next[index]
        if (!existing) return next
        next[index] = {
          ...existing,
          quantity: Math.min(MAX_QUANTITY, existing.quantity + amount),
        }
      } else {
        next.push({ productId, variantId, quantity: Math.min(MAX_QUANTITY, amount) })
      }
      return next
    })
    setMessage(`Added ${product.name}, ${variant.name}, to the cart.`)
    setIsOpen(true)
  }, [])

  const setQuantity = useCallback((productId: string, variantId: string, quantity: number) => {
    setLines((current) => {
      if (quantity < 1) {
        return current.filter((line) => !(line.productId === productId && line.variantId === variantId))
      }
      return current.map((line) =>
        line.productId === productId && line.variantId === variantId
          ? { ...line, quantity: Math.min(MAX_QUANTITY, Math.round(quantity)) }
          : line,
      )
    })
  }, [])

  const removeItem = useCallback((productId: string, variantId: string) => {
    const product = findProduct(catalog, productId)
    setLines((current) =>
      current.filter((line) => !(line.productId === productId && line.variantId === variantId)),
    )
    if (product) setMessage(`Removed ${product.name} from the cart.`)
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const count = useMemo(() => lines.reduce((sum, line) => sum + line.quantity, 0), [lines])

  const value = useMemo(
    () => ({ lines, count, isOpen, message, openCart, closeCart, addItem, setQuantity, removeItem, clear }),
    [lines, count, isOpen, message, openCart, closeCart, addItem, setQuantity, removeItem, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
