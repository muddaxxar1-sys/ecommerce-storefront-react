import { createContext } from 'react'
import type { CartLine, Product } from './types.ts'

export type ProductsState = {
  products: Product[] | null
  loading: boolean
}

export type CartState = {
  lines: CartLine[]
  count: number
  isOpen: boolean
  message: string
  openCart: () => void
  closeCart: () => void
  addItem: (productId: string, variantId: string, quantity?: number) => void
  setQuantity: (productId: string, variantId: string, quantity: number) => void
  removeItem: (productId: string, variantId: string) => void
  clear: () => void
}

export type WishlistState = {
  ids: string[]
  message: string
  has: (productId: string) => boolean
  toggle: (productId: string) => void
}

export const ProductsContext = createContext<ProductsState | null>(null)
export const CartContext = createContext<CartState | null>(null)
export const WishlistContext = createContext<WishlistState | null>(null)
