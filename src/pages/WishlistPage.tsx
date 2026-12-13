import { Link } from 'react-router-dom'
import { Button, ButtonLink } from '../components/Button.tsx'
import { CatalogImage } from '../components/CatalogImage.tsx'
import { EmptyState } from '../components/EmptyState.tsx'
import { Price } from '../components/Price.tsx'
import { Shell } from '../components/Shell.tsx'
import { ProductGridSkeleton } from '../components/Skeleton.tsx'
import { useCart } from '../hooks/useCart.ts'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useProducts } from '../hooks/useProducts.ts'
import { useWishlist } from '../hooks/useWishlist.ts'
import { fromPrice, hasPriceRange } from '../lib/catalog.ts'
import type { Product } from '../types.ts'

export function WishlistPage() {
  useDocumentTitle('Wishlist — Halden')
  const { products, loading } = useProducts()
  const wishlist = useWishlist()
  const cart = useCart()
  const saved = wishlist.ids
    .map((id) => products?.find((product) => product.id === id))
    .filter((product): product is Product => Boolean(product))

  return (
    <Shell className="py-10 sm:py-14">
      <p className="text-xs tracking-[0.18em] text-clay uppercase">Saved</p>
      <h1 className="mt-2 font-serif text-5xl sm:text-6xl">Wishlist</h1>
      <p className="mt-4 max-w-xl text-muted">
        Saved in this browser. Moving a piece to the cart keeps it here until you remove it.
      </p>

      {loading || !products ? (
        <div className="mt-10">
          <ProductGridSkeleton count={3} />
        </div>
      ) : saved.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Nothing saved yet"
            body="Use the heart on a piece to keep it here. The list stays on this device."
            action={{ to: '/shop', label: 'Browse the shop' }}
          />
        </div>
      ) : (
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {saved.map((product) => {
            const available = product.variants.filter((variant) => variant.inStock)
            const only = available.length === 1 ? available[0] : undefined
            return (
              <li key={product.id} className="grid gap-4 py-6 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center">
                <Link to={`/product/${product.slug}`} className="block bg-paper-deep">
                  <CatalogImage src={product.images[0] ?? ''} alt="" className="aspect-square w-full object-cover sm:size-28" />
                </Link>
                <div>
                  <p className="text-[11px] tracking-[0.16em] text-muted uppercase">{product.category}</p>
                  <Link to={`/product/${product.slug}`} className="mt-1 block font-serif text-3xl hover:text-clay">
                    {product.name}
                  </Link>
                  <Price
                    className="mt-2 text-sm tabular-nums"
                    value={fromPrice(product)}
                    compareAt={product.compareAt}
                    from={hasPriceRange(product)}
                  />
                </div>
                <div className="flex flex-wrap gap-3">
                  {only ? (
                    <Button onClick={() => cart.addItem(product.id, only.id, 1)}>Add {only.name}</Button>
                  ) : available.length > 1 ? (
                    <ButtonLink to={`/product/${product.slug}`}>Choose options</ButtonLink>
                  ) : (
                    <Button disabled>Out of stock</Button>
                  )}
                  <Button variant="secondary" onClick={() => wishlist.toggle(product.id)}>
                    Remove
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Shell>
  )
}
