import { Link } from 'react-router-dom'
import { useWishlist } from '../hooks/useWishlist.ts'
import { fromPrice, hasPriceRange } from '../lib/catalog.ts'
import { cx } from '../lib/cx.ts'
import type { Product } from '../types.ts'
import { CatalogImage } from './CatalogImage.tsx'
import { IconHeart } from './Icons.tsx'
import { Price } from './Price.tsx'

export function ProductCard({ product }: { product: Product }) {
  const wishlist = useWishlist()
  const saved = wishlist.has(product.id)
  const price = fromPrice(product)

  return (
    <article className="group relative">
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative overflow-hidden bg-paper-deep">
          {product.badge ? (
            <span className="absolute top-3 left-3 z-10 bg-foam px-2 py-1 text-[11px] tracking-[0.14em] uppercase">
              {product.badge}
            </span>
          ) : null}
          <CatalogImage
            src={product.images[0] ?? ''}
            alt=""
            className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
        <div className="mt-4 pr-12">
          <p className="text-[11px] tracking-[0.16em] text-muted uppercase">{product.category}</p>
          <h3 className="mt-1 font-serif text-2xl leading-tight">{product.name}</h3>
          <Price
            className="mt-2 text-sm tabular-nums"
            value={price}
            compareAt={product.compareAt}
            from={hasPriceRange(product)}
          />
        </div>
      </Link>
      <button
        type="button"
        className={cx(
          'absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full bg-foam/90 backdrop-blur-sm',
          saved && 'text-clay',
        )}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        onClick={() => wishlist.toggle(product.id)}
      >
        <IconHeart filled={saved} />
      </button>
    </article>
  )
}
