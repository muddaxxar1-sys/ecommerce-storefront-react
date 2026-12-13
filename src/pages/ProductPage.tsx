import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../components/Button.tsx'
import { CatalogImage } from '../components/CatalogImage.tsx'
import { EmptyState } from '../components/EmptyState.tsx'
import { IconHeart } from '../components/Icons.tsx'
import { Price } from '../components/Price.tsx'
import { ProductCard } from '../components/ProductCard.tsx'
import { QuantityStepper } from '../components/QuantityStepper.tsx'
import { Shell } from '../components/Shell.tsx'
import { ProductPageSkeleton } from '../components/Skeleton.tsx'
import { useCart } from '../hooks/useCart.ts'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useProducts } from '../hooks/useProducts.ts'
import { useWishlist } from '../hooks/useWishlist.ts'
import {
  SHIPPING_COPY,
  defaultVariant,
  findVariant,
  relatedProducts,
  unitPrice,
} from '../lib/catalog.ts'
import { cx } from '../lib/cx.ts'
import type { Product } from '../types.ts'

export function ProductPage() {
  const { slug } = useParams()
  const { products, loading } = useProducts()
  const product = products?.find((item) => item.slug === slug)

  useDocumentTitle(product ? `${product.name} — Halden` : 'Piece — Halden')

  if (loading || !products) {
    return (
      <Shell className="py-10">
        <ProductPageSkeleton />
      </Shell>
    )
  }

  if (!product) {
    return (
      <Shell className="py-16">
        <EmptyState
          title="This piece is not in the catalog"
          body="The name may have changed. The shop still has the full list."
          action={{ to: '/shop', label: 'Back to the shop' }}
        />
      </Shell>
    )
  }

  return <ProductDetail key={product.id} product={product} products={products} />
}

function ProductDetail({ product, products }: { product: Product; products: Product[] }) {
  const cart = useCart()
  const wishlist = useWishlist()
  const [imageIndex, setImageIndex] = useState(0)
  const [variantId, setVariantId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const saved = wishlist.has(product.id)
  const variant = (variantId ? findVariant(product, variantId) : undefined) ?? defaultVariant(product)
  const related = relatedProducts(products, product)
  const price = variant ? unitPrice(product, variant) : product.price

  if (!variant) return null

  const images = product.images

  return (
    <Shell className="py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/" className="inline-flex min-h-11 items-center hover:text-ink">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link to="/shop" className="inline-flex min-h-11 items-center hover:text-ink">Shop</Link></li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="inline-flex min-h-11 items-center hover:text-ink">
              {product.category}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{product.name}</li>
        </ol>
      </nav>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
        <div
          tabIndex={images.length > 1 ? 0 : undefined}
          aria-label={images.length > 1 ? 'Product images. Use the left and right arrow keys to change the photo.' : undefined}
          onKeyDown={(event) => {
            if (images.length < 2) return
            if (event.key === 'ArrowRight') {
              event.preventDefault()
              setImageIndex((index) => (index + 1) % images.length)
            }
            if (event.key === 'ArrowLeft') {
              event.preventDefault()
              setImageIndex((index) => (index - 1 + images.length) % images.length)
            }
          }}
        >
          <CatalogImage
            src={images[imageIndex] ?? ''}
            alt={`${product.name}, image ${imageIndex + 1} of ${images.length}`}
            priority
            className="aspect-[4/5] w-full bg-paper-deep object-cover"
          />
          {images.length > 1 ? (
            <p className="mt-3 text-sm text-muted tabular-nums" aria-live="polite">
              Image {imageIndex + 1} of {images.length}
            </p>
          ) : null}
          {images.length > 1 ? (
          <div className="mt-3 flex gap-3" role="group" aria-label="Choose a photo">
            {images.map((src, index) => (
              <button
                key={`${src}-${index}`}
                type="button"
                aria-pressed={index === imageIndex}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                onClick={() => setImageIndex(index)}
                className={cx(
                  'size-16 overflow-hidden border bg-paper-deep',
                  index === imageIndex ? 'border-ink' : 'border-line',
                )}
              >
                <CatalogImage src={src} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-24">
          <p className="text-xs tracking-[0.18em] text-muted uppercase">{product.category}</p>
          <h1 className="mt-2 font-serif text-5xl leading-none text-balance">{product.name}</h1>
          <Price className="mt-4 text-lg tabular-nums" value={price} compareAt={product.compareAt} />
          <p className="mt-6 max-w-prose leading-relaxed text-muted">{product.description}</p>

          <fieldset className="mt-8">
            <legend className="text-sm">
              {product.optionName}
              <span className="text-muted"> — {variant.name}</span>
              {!variant.inStock ? <span className="text-clay">, out of stock</span> : null}
            </legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {product.variants.map((option) => {
                const selected = option.id === variant.id
                return (
                  <label
                    key={option.id}
                    className={cx(
                      'cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-offset-4',
                      !option.inStock && 'opacity-70',
                    )}
                  >
                    <input
                      type="radio"
                      name={`${product.id}-option`}
                      value={option.id}
                      checked={selected}
                      onChange={() => setVariantId(option.id)}
                      className="sr-only"
                      aria-label={`${option.name}${option.inStock ? '' : ', out of stock'}`}
                    />
                    {option.swatch ? (
                      <span
                        className={cx(
                          'relative grid size-11 place-items-center rounded-full border border-line',
                          selected && 'ring-2 ring-ink ring-offset-2',
                        )}
                        style={{ backgroundColor: option.swatch }}
                      >
                        {!option.inStock ? (
                          <span aria-hidden="true" className="block h-px w-6 rotate-45 bg-ink" />
                        ) : null}
                      </span>
                    ) : (
                      <span
                        className={cx(
                          'grid min-h-11 min-w-11 place-items-center border px-3 text-sm',
                          selected ? 'border-ink bg-ink text-foam' : 'border-line bg-foam',
                          !option.inStock && 'line-through',
                        )}
                      >
                        {option.name}
                      </span>
                    )}
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={quantity}
              label={`Quantity for ${product.name}`}
              onChange={(next) => setQuantity(Math.min(12, Math.max(1, next)))}
            />
            <Button
              disabled={!variant.inStock}
              onClick={() => cart.addItem(product.id, variant.id, quantity)}
            >
              {variant.inStock ? 'Add to cart' : 'Out of stock'}
            </Button>
            <Button
              variant="secondary"
              aria-pressed={saved}
              onClick={() => wishlist.toggle(product.id)}
            >
              <IconHeart filled={saved} />
              {saved ? 'Saved' : 'Save'}
            </Button>
          </div>

          <div className="mt-10 border-t border-line">
            <details className="group border-b border-line py-4" open>
              <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-medium">
                Details
                <span aria-hidden="true" className="text-lg leading-none group-open:hidden">+</span>
                <span aria-hidden="true" className="hidden text-lg leading-none group-open:inline">–</span>
              </summary>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
                {product.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </details>
            <details className="group border-b border-line py-4">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-medium">
                Materials
                <span aria-hidden="true" className="text-lg leading-none group-open:hidden">+</span>
                <span aria-hidden="true" className="hidden text-lg leading-none group-open:inline">–</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{product.materials}</p>
            </details>
            <details className="group border-b border-line py-4">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-medium">
                Shipping
                <span aria-hidden="true" className="text-lg leading-none group-open:hidden">+</span>
                <span aria-hidden="true" className="hidden text-lg leading-none group-open:inline">–</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{SHIPPING_COPY}</p>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-20">
          <h2 className="font-serif text-4xl">Alongside it</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </Shell>
  )
}
