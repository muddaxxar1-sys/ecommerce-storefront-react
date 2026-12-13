import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../hooks/useCart.ts'
import { useWishlist } from '../hooks/useWishlist.ts'
import { CATEGORY_ORDER } from '../lib/catalog.ts'
import { cx } from '../lib/cx.ts'
import { IconBag, IconClose, IconHeart, IconMenu, IconSearch } from './Icons.tsx'

const linkClass = 'text-sm tracking-wide hover:text-clay'

export function Header() {
  const cart = useCart()
  const wishlist = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [query, setQuery] = useState('')
  const selectedCategories = params.getAll('category')
  const soleCategory = selectedCategories.length === 1 ? selectedCategories[0] : null
  const routeKey = `${location.pathname}?${location.search}`
  const [menuState, setMenuState] = useState({ routeKey, open: false })

  if (menuState.routeKey !== routeKey || (cart.isOpen && menuState.open)) {
    setMenuState({ routeKey, open: false })
  }

  const menuOpen = menuState.open

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = query.trim()
    navigate(next ? `/shop?q=${encodeURIComponent(next)}` : '/shop')
    setQuery('')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          className="grid size-11 place-items-center lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuState((current) => ({ routeKey, open: !current.open }))}
        >
          <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
          {menuOpen ? <IconClose /> : <IconMenu />}
        </button>

        <Link to="/" aria-label="Halden, home" className="flex items-center gap-2">
          <span aria-hidden="true" className="grid size-8 place-items-center bg-ink font-serif text-lg text-foam">
            H
          </span>
          <span aria-hidden="true" className="font-serif text-2xl leading-none tracking-tight">
            Halden
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-5 lg:flex" aria-label="Primary">
          <Link
            to="/shop"
            className={cx(linkClass, location.pathname === '/shop' && !soleCategory && 'underline decoration-clay underline-offset-8')}
            aria-current={location.pathname === '/shop' && !soleCategory ? 'page' : undefined}
          >
            Shop
          </Link>
          {CATEGORY_ORDER.map((category) => (
            <Link
              key={category}
              to={`/shop?category=${encodeURIComponent(category)}`}
              className={cx(linkClass, soleCategory === category && 'underline decoration-clay underline-offset-8')}
              aria-current={location.pathname === '/shop' && soleCategory === category ? 'page' : undefined}
            >
              {category}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <form role="search" onSubmit={submitSearch} className="relative hidden md:block">
            <label htmlFor="header-search" className="sr-only">
              Search the catalog
            </label>
            <input
              id="header-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search objects"
              className="h-11 w-44 border border-line bg-foam pr-11 pl-3 text-sm lg:w-56"
            />
            <button type="submit" className="absolute top-0 right-0 grid size-11 place-items-center" aria-label="Search">
              <IconSearch />
            </button>
          </form>

          <Link
            to="/wishlist"
            className="relative grid size-11 place-items-center"
            aria-label={`Wishlist, ${wishlist.ids.length} ${wishlist.ids.length === 1 ? 'item' : 'items'}`}
          >
            <IconHeart filled={wishlist.ids.length > 0} />
            {wishlist.ids.length > 0 ? (
              <span aria-hidden="true" className="absolute top-1 right-1 min-w-4 bg-ink px-1 text-center text-[10px] text-foam">
                {wishlist.ids.length}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            className="relative grid size-11 place-items-center"
            aria-label={`Open cart, ${cart.count} ${cart.count === 1 ? 'item' : 'items'}`}
            onClick={cart.openCart}
          >
            <IconBag />
            {cart.count > 0 ? (
              <span aria-hidden="true" className="absolute top-1 right-1 min-w-4 bg-clay px-1 text-center text-[10px] text-foam">
                {cart.count}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div id="mobile-nav" className="max-h-[calc(100svh-6.5rem)] overflow-auto border-t border-line px-4 py-4 lg:hidden">
          <form role="search" onSubmit={submitSearch} className="mb-4 md:hidden">
            <label htmlFor="mobile-search" className="mb-1.5 block text-sm">
              Search the catalog
            </label>
            <div className="flex gap-2">
              <input
                id="mobile-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-11 min-w-0 flex-1 border border-line bg-foam px-3 text-sm"
              />
              <button type="submit" className="h-11 border border-ink px-4 text-sm">
                Search
              </button>
            </div>
          </form>
          <nav aria-label="Mobile" className="grid gap-1">
            <Link to="/shop" className="min-h-11 py-2 text-lg">
              Shop
            </Link>
            {CATEGORY_ORDER.map((category) => (
              <Link key={category} to={`/shop?category=${encodeURIComponent(category)}`} className="min-h-11 py-2 text-lg">
                {category}
              </Link>
            ))}
            <Link to="/wishlist" className="min-h-11 py-2 text-lg">
              Wishlist
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
