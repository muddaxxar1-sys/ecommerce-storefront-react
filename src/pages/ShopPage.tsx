import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState.tsx'
import { ProductCard } from '../components/ProductCard.tsx'
import { Shell } from '../components/Shell.tsx'
import { ProductGridSkeleton } from '../components/Skeleton.tsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useProducts } from '../hooks/useProducts.ts'
import {
  CATEGORY_ORDER,
  filterProducts,
  isSortKey,
  priceCeiling,
} from '../lib/catalog.ts'
import { cx } from '../lib/cx.ts'
import { formatMoney } from '../lib/money.ts'
import type { SortKey } from '../types.ts'

export function ShopPage() {
  useDocumentTitle('Shop — Halden')
  const { products, loading } = useProducts()
  const [params, setSearchParams] = useSearchParams()

  const query = params.get('q') ?? ''
  const categories = params.getAll('category')
  const min = Math.max(0, Number(params.get('min') ?? 0) || 0)
  const maxParam = params.get('max')
  const max = maxParam === null ? null : Number(maxParam)
  const sortParam = params.get('sort')
  const sort: SortKey = isSortKey(sortParam) ? sortParam : 'featured'
  const ceiling = products ? priceCeiling(products) : 1400
  const sliderMax = max === null || !Number.isFinite(max) ? ceiling : Math.min(ceiling, Math.max(0, max))
  const invalidRange = max !== null && Number.isFinite(max) && min > max

  const results = useMemo(() => {
    if (!products) return []
    return filterProducts(products, {
      q: query,
      categories,
      min,
      max: max !== null && Number.isFinite(max) ? max : null,
      sort,
    })
  }, [products, query, categories, min, max, sort])

  function commit(mutate: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(params)
    mutate(next)
    setSearchParams(next, { replace: true })
  }

  function toggleCategory(category: string) {
    commit((next) => {
      const current = next.getAll('category')
      const has = current.includes(category)
      next.delete('category')
      for (const item of current) {
        if (item !== category) next.append('category', item)
      }
      if (!has) next.append('category', category)
    })
  }

  const filtersActive =
    query.trim() !== '' || categories.length > 0 || min > 0 || (max !== null && max < ceiling)

  function clearFilters() {
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  return (
    <Shell className="py-10 sm:py-14">
      <p className="text-xs tracking-[0.18em] text-clay uppercase">Catalog</p>
      <h1 className="mt-2 font-serif text-5xl sm:text-6xl">The collection</h1>
      <p className="mt-4 max-w-xl text-muted">
        A short fictional catalog. Filter by room, price, or a word from the description.
      </p>

      <div className="mt-8 flex flex-col gap-4 border-y border-line py-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full lg:max-w-md">
          <label htmlFor="shop-search" className="mb-1.5 block text-sm">
            Search
          </label>
          <input
            id="shop-search"
            type="search"
            value={query}
            placeholder="Lamp, linen, oak…"
            onChange={(event) => {
              const value = event.target.value
              commit((next) => {
                if (value.trim() === '') next.delete('q')
                else next.set('q', value)
              })
            }}
            className="min-h-11 w-full border border-line bg-foam px-3"
          />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="shop-sort" className="mb-1.5 block text-sm">
              Sort
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(event) => {
                const value = event.target.value
                commit((next) => {
                  if (value === 'featured') next.delete('sort')
                  else next.set('sort', value)
                })
              }}
              className="min-h-11 border border-line bg-foam px-3"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
              <option value="name">Name, A to Z</option>
            </select>
          </div>
          <button
            type="button"
            className="min-h-11 border border-line px-4 text-sm lg:hidden"
            aria-expanded={params.get('filters') === 'open'}
            aria-controls="shop-filters"
            onClick={() => {
              commit((next) => {
                if (next.get('filters') === 'open') next.delete('filters')
                else next.set('filters', 'open')
              })
            }}
          >
            {params.get('filters') === 'open' ? 'Hide filters' : 'Show filters'}
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside
          id="shop-filters"
          aria-label="Filters"
          className={cx(params.get('filters') === 'open' ? 'block' : 'max-lg:hidden', 'lg:block')}
        >
          <fieldset>
            <legend className="text-sm font-medium">Category</legend>
            <div className="mt-3 space-y-2">
              {CATEGORY_ORDER.map((category) => {
                const id = `category-${category.toLowerCase()}`
                return (
                  <label key={category} htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                    <input
                      id={id}
                      type="checkbox"
                      checked={categories.includes(category)}
                      onChange={() => toggleCategory(category)}
                      className="size-4 accent-ink"
                    />
                    {category}
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="mt-8">
            <label htmlFor="price-max" className="text-sm font-medium">
              Price up to <span className="tabular-nums">{formatMoney(sliderMax)}</span>
            </label>
            <input
              id="price-max"
              type="range"
              min={0}
              max={ceiling}
              step={10}
              value={sliderMax}
              onChange={(event) => {
                const value = Number(event.target.value)
                commit((next) => {
                  if (value >= ceiling) next.delete('max')
                  else next.set('max', String(value))
                })
              }}
              className="mt-3"
            />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="price-min" className="mb-1.5 block text-xs tracking-wide text-muted uppercase">
                  Minimum
                </label>
                <input
                  id="price-min"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={params.get('min') ?? ''}
                  placeholder="0"
                  onChange={(event) => {
                    const value = event.target.value
                    commit((next) => {
                      if (value === '' || Number(value) <= 0) next.delete('min')
                      else next.set('min', String(Math.max(0, Number(value))))
                    })
                  }}
                  className="min-h-11 w-full border border-line bg-foam px-3"
                />
              </div>
              <div>
                <label htmlFor="price-max-number" className="mb-1.5 block text-xs tracking-wide text-muted uppercase">
                  Maximum
                </label>
                <input
                  id="price-max-number"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={maxParam ?? ''}
                  placeholder={String(ceiling)}
                  onChange={(event) => {
                    const value = event.target.value
                    commit((next) => {
                      if (value === '') next.delete('max')
                      else next.set('max', String(Math.max(0, Number(value))))
                    })
                  }}
                  className="min-h-11 w-full border border-line bg-foam px-3"
                />
              </div>
            </div>
          </div>

          {filtersActive ? (
            <button type="button" className="mt-6 min-h-11 text-sm underline underline-offset-4" onClick={clearFilters}>
              Clear filters
            </button>
          ) : null}
        </aside>

        <div>
          <p className="mb-6 text-sm text-muted" aria-live="polite">
            {loading
              ? 'Loading the catalog'
              : `${results.length} ${results.length === 1 ? 'object' : 'objects'}`}
          </p>
          {invalidRange ? (
            <p className="mb-6 text-sm text-clay" role="status">
              The minimum is higher than the maximum, so nothing can match.
            </p>
          ) : null}
          {loading || !products ? (
            <ProductGridSkeleton />
          ) : results.length === 0 ? (
            <EmptyState
              title="Nothing matches"
              body={
                query
                  ? `No pieces mention “${query}”. Try a material, a room, or clear the filters.`
                  : 'Those filters leave the catalog empty. Widen the price or clear them.'
              }
              action={{ to: '/shop', label: 'Clear and show everything' }}
            />
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 xl:grid-cols-3">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Shell>
  )
}
