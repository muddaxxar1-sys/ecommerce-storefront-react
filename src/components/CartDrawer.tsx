import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart.ts'
import { FREE_SHIPPING_AT, catalog, findProduct, findVariant, unitPrice } from '../lib/catalog.ts'
import { formatMoney } from '../lib/money.ts'
import { CatalogImage } from './CatalogImage.tsx'
import { QuantityStepper } from './QuantityStepper.tsx'

export function CartDrawer() {
  const { lines, isOpen, closeCart, setQuantity, removeItem } = useCart()
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const restoreFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isOpen) return
    restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const root = dialogRef.current
    root?.querySelector<HTMLElement>('button, [href]')?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeCart()
        return
      }
      if (event.key !== 'Tab' || !root) return
      const items = [...root.querySelectorAll<HTMLElement>('a, button, input, select, textarea')].filter(
        (element) => !element.hasAttribute('disabled') && element.tabIndex !== -1,
      )
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      restoreFocus.current?.focus()
    }
  }, [isOpen, closeCart])

  const resolved = lines.flatMap((line) => {
    const product = findProduct(catalog, line.productId)
    if (!product) return []
    const variant = findVariant(product, line.variantId)
    if (!variant) return []
    const price = unitPrice(product, variant)
    return [{ line, product, variant, price, total: price * line.quantity }]
  })
  const subtotal = resolved.reduce((sum, item) => sum + item.total, 0)
  const remaining = Math.max(0, FREE_SHIPPING_AT - subtotal)

  return (
    <div className={isOpen ? 'fixed inset-0 z-50' : 'pointer-events-none fixed inset-0 z-50'} inert={!isOpen}>
      <button
        type="button"
        className={`absolute inset-0 bg-ink/40 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        aria-label="Close cart"
        onClick={closeCart}
        tabIndex={isOpen ? 0 : -1}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!isOpen}
        className={`absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-foam transition-transform duration-300 ${isOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full shadow-none'}`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id={titleId} className="font-serif text-3xl">
            Cart
          </h2>
          <button type="button" className="min-h-11 px-2 text-sm underline underline-offset-4" onClick={closeCart}>
            Close
          </button>
        </div>

        {resolved.length === 0 ? (
          <div className="grid flex-1 place-items-center px-6 text-center">
            <div>
              <p className="font-serif text-3xl">Your cart is empty</p>
              <p className="mt-3 text-sm text-muted">Pieces you add stay in this browser until you remove them.</p>
              <Link to="/shop" onClick={closeCart} className="mt-6 inline-flex min-h-11 items-center bg-ink px-5 text-sm text-foam">
                Browse the shop
              </Link>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-6 overflow-auto px-5 py-5">
              {resolved.map(({ line, product, variant, price, total }) => {
                const label = `${product.name}, ${variant.name}`
                return (
                  <li key={`${line.productId}:${line.variantId}`} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4">
                    <Link to={`/product/${product.slug}`} onClick={closeCart} className="block size-20 self-start bg-paper-deep">
                      <CatalogImage src={product.images[0] ?? ''} alt="" className="size-20 object-cover" />
                    </Link>
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link to={`/product/${product.slug}`} onClick={closeCart} className="font-serif text-xl leading-tight hover:text-clay">
                            {product.name}
                          </Link>
                          <p className="mt-1 text-sm text-muted">{variant.name}</p>
                        </div>
                        <p className="text-sm tabular-nums">{formatMoney(total)}</p>
                      </div>
                      <p className="mt-1 text-xs text-muted tabular-nums">{formatMoney(price)} each</p>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <QuantityStepper
                          value={line.quantity}
                          min={1}
                          label={`Quantity for ${label}`}
                          onChange={(next) => setQuantity(line.productId, line.variantId, next)}
                        />
                        <button
                          type="button"
                          className="min-h-11 text-sm underline underline-offset-4"
                          onClick={() => removeItem(line.productId, line.variantId)}
                        >
                          Remove <span className="sr-only">{label}</span>
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="border-t border-line px-5 py-5">
              <div className="flex items-baseline justify-between">
                <p className="text-sm">Subtotal</p>
                <p className="font-serif text-3xl tabular-nums">{formatMoney(subtotal)}</p>
              </div>
              <p className="mt-2 text-sm text-muted">
                {remaining === 0
                  ? 'Standard shipping is complimentary at this subtotal.'
                  : `${formatMoney(remaining)} away from complimentary standard shipping.`}
              </p>
              <Link
                to="/checkout"
                onClick={closeCart}
                className="mt-4 flex min-h-11 items-center justify-center bg-ink px-5 text-sm font-medium text-foam hover:bg-clay"
              >
                Checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
