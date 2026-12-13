import { Link } from 'react-router-dom'
import { CATEGORY_ORDER } from '../lib/catalog.ts'

const year = new Date().getFullYear()

export function Footer() {

  return (
    <footer className="mt-20 border-t border-line bg-foam">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="font-serif text-3xl">Halden</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            A fictional house of objects. Nothing here is for sale, and checkout never charges a card.
          </p>
        </div>
        <div>
          <h2 className="text-xs tracking-[0.16em] uppercase">Visit</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/shop" className="inline-flex min-h-11 items-center hover:text-clay">Shop</Link></li>
            <li><Link to="/wishlist" className="inline-flex min-h-11 items-center hover:text-clay">Wishlist</Link></li>
            <li><Link to="/checkout" className="inline-flex min-h-11 items-center hover:text-clay">Checkout</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-xs tracking-[0.16em] uppercase">Rooms</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {CATEGORY_ORDER.map((category) => (
              <li key={category}>
                <Link to={`/shop?category=${encodeURIComponent(category)}`} className="inline-flex min-h-11 items-center hover:text-clay">
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs tracking-[0.16em] uppercase">Credit</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Storefront by Muddassar Raza, a frontend developer working with React, Tailwind, Shopify, WordPress, and Webflow.
          </p>
          <p className="mt-3 text-sm">
            <a className="underline decoration-line underline-offset-4 hover:decoration-clay" href="https://github.com/muddaxxar1-sys" rel="noreferrer">
              GitHub
            </a>
          </p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} Halden. Demonstration store.</p>
          <p>
            Photographs from{' '}
            <a className="underline underline-offset-4" href="https://unsplash.com" rel="noreferrer">
              Unsplash
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  )
}
