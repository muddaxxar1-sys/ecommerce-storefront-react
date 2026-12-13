import { useContext } from 'react'
import { ProductsContext } from '../state.ts'

export function useProducts() {
  const value = useContext(ProductsContext)
  if (!value) throw new Error('useProducts must be used within ProductsProvider')
  return value
}
