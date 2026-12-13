import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useCart } from '../hooks/useCart.ts'
import { useWishlist } from '../hooks/useWishlist.ts'
import { CartDrawer } from './CartDrawer.tsx'
import { Footer } from './Footer.tsx'
import { Header } from './Header.tsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function Layout() {
  const cart = useCart()
  const wishlist = useWishlist()

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[70] focus:bg-ink focus:px-4 focus:py-2 focus:text-foam"
        onClick={(event) => {
          event.preventDefault()
          const main = document.getElementById('main')
          if (!main) return
          main.focus()
          main.scrollIntoView()
        }}
      >
        Skip to content
      </a>
      <div className="bg-ink px-4 py-2 text-center text-xs tracking-wide text-foam">
        Demonstration store. Browse freely — checkout never charges a card.
      </div>
      <Header />
      <ScrollToTop />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <div className="sr-only" aria-live="polite">
        {cart.message}
      </div>
      <div className="sr-only" aria-live="polite">
        {wishlist.message}
      </div>
    </div>
  )
}
