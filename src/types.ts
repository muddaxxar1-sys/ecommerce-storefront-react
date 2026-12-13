export type Variant = {
  id: string
  name: string
  swatch?: string
  priceDelta?: number
  inStock: boolean
}

export type Product = {
  id: string
  slug: string
  name: string
  category: string
  price: number
  compareAt?: number
  featured?: boolean
  badge?: string
  description: string
  details: string[]
  materials: string
  optionName: string
  images: string[]
  variants: Variant[]
}

export type CartLine = {
  productId: string
  variantId: string
  quantity: number
}

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'
