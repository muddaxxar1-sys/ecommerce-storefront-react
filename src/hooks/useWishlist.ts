import { useContext } from 'react'
import { WishlistContext } from '../state.ts'

export function useWishlist() {
  const value = useContext(WishlistContext)
  if (!value) throw new Error('useWishlist must be used within WishlistProvider')
  return value
}
