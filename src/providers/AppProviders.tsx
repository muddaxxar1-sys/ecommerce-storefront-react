import type { ReactNode } from 'react'
import { CartProvider } from './CartProvider.tsx'
import { ProductsProvider } from './ProductsProvider.tsx'
import { WishlistProvider } from './WishlistProvider.tsx'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ProductsProvider>
      <CartProvider>
        <WishlistProvider>{children}</WishlistProvider>
      </CartProvider>
    </ProductsProvider>
  )
}
