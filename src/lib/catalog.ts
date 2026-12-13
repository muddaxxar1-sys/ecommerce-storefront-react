import raw from '../data/products.json'
import type { Product, SortKey, Variant } from '../types.ts'

export const CATEGORY_ORDER = ['Lighting', 'Seating', 'Textiles', 'Tableware', 'Apparel'] as const

export const FREE_SHIPPING_AT = 150
export const STANDARD_SHIPPING = 12
export const EXPRESS_SHIPPING = 22
export const TAX_RATE = 0.08

export const SHIPPING_COPY =
  'Standard shipping is $12, or complimentary over $150. Express is $22. These rates belong to the demonstration checkout. They are not a quote from a carrier.'

export const catalog = raw as Product[]

export function fromPrice(product: Product) {
  return Math.min(...product.variants.map((variant) => unitPrice(product, variant)))
}

export function unitPrice(product: Product, variant: Variant) {
  return product.price + (variant.priceDelta ?? 0)
}

export function hasPriceRange(product: Product) {
  const prices = product.variants.map((variant) => unitPrice(product, variant))
  return Math.min(...prices) !== Math.max(...prices)
}

export function priceCeiling(products: Product[]) {
  const max = Math.max(...products.map(fromPrice), 0)
  return Math.ceil(max / 100) * 100
}

export function findProduct(products: Product[], productId: string) {
  return products.find((product) => product.id === productId)
}

export function findVariant(product: Product, variantId: string) {
  return product.variants.find((variant) => variant.id === variantId)
}

export function defaultVariant(product: Product) {
  return product.variants.find((variant) => variant.inStock) ?? product.variants[0]
}

export function relatedProducts(products: Product[], product: Product, limit = 4) {
  const sameCategory = products.filter(
    (item) => item.category === product.category && item.id !== product.id,
  )
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit)
  const others = products.filter(
    (item) => item.id !== product.id && !sameCategory.some((same) => same.id === item.id),
  )
  return [...sameCategory, ...others].slice(0, limit)
}

export function filterProducts(
  products: Product[],
  criteria: {
    q: string
    categories: string[]
    min: number
    max: number | null
    sort: SortKey
  },
) {
  const query = criteria.q.trim().toLowerCase()
  const filtered = products.filter((product) => {
    const price = fromPrice(product)
    if (criteria.categories.length > 0 && !criteria.categories.includes(product.category)) {
      return false
    }
    if (price < criteria.min) return false
    if (criteria.max !== null && price > criteria.max) return false
    if (!query) return true
    const haystack = [
      product.name,
      product.category,
      product.description,
      product.materials,
      product.optionName,
      ...product.variants.map((variant) => variant.name),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })

  return filtered.sort((a, b) => {
    if (criteria.sort === 'price-asc') return fromPrice(a) - fromPrice(b) || a.name.localeCompare(b.name)
    if (criteria.sort === 'price-desc') return fromPrice(b) - fromPrice(a) || a.name.localeCompare(b.name)
    if (criteria.sort === 'name') return a.name.localeCompare(b.name)
    const featuredDelta = Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    return featuredDelta || a.name.localeCompare(b.name)
  })
}

export function isSortKey(value: string | null): value is SortKey {
  return value === 'featured' || value === 'price-asc' || value === 'price-desc' || value === 'name'
}
