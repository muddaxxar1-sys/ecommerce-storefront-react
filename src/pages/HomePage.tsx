import { Link } from 'react-router-dom'
import { ButtonLink } from '../components/Button.tsx'
import { CatalogImage } from '../components/CatalogImage.tsx'
import { CategorySkeleton, ProductGridSkeleton } from '../components/Skeleton.tsx'
import { ProductCard } from '../components/ProductCard.tsx'
import { Shell } from '../components/Shell.tsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useProducts } from '../hooks/useProducts.ts'
import { CATEGORY_ORDER } from '../lib/catalog.ts'

const HERO =
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80'
const EDITORIAL =
  'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1600&q=80'

const MATERIALS = [
  {
    index: '01',
    title: 'Brass',
    body: 'The dome pendants are brushed, not polished. They throw a warm pool downward and stay quiet from the side.',
  },
  {
    index: '02',
    title: 'Oak',
    body: 'The swivel chair sits on a star of solid oak. The photograph shows that base, oiled and left uncovered.',
  },
  {
    index: '03',
    title: 'Velvet',
    body: 'The green sofa is cotton velvet with a short pile. It reads dark in the room and lighter where the nap is brushed.',
  },
]

export function HomePage() {
  useDocumentTitle('Halden — Objects for the house')
  const { products, loading } = useProducts()
  const featured = products?.filter((product) => product.featured) ?? []

  return (
    <>
      <Shell className="grid items-start gap-10 pt-8 pb-14 lg:grid-cols-12 lg:gap-12 lg:pt-12 lg:pb-20">
        <div className="lg:col-span-6 lg:pb-6">
          <p className="text-xs font-medium tracking-[0.22em] text-clay uppercase">Winter collection</p>
          <h1 className="mt-4 font-serif text-5xl leading-[0.92] text-balance sm:text-6xl">
            Quiet objects for rooms you actually live in.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Lighting, seating, textiles, and a few things to wear. Chosen for the hour after the lamps come on.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/shop">Shop the collection</ButtonLink>
            <ButtonLink to="/shop?category=Lighting" variant="secondary">
              View lighting
            </ButtonLink>
          </div>
        </div>
        <div className="relative lg:col-span-6">
          <div className="absolute -bottom-6 -left-6 hidden h-40 w-40 bg-clay lg:block" aria-hidden="true" />
          <figure className="relative">
            <CatalogImage
              src={HERO}
              alt="Sunlit living room with a brown sofa, white chairs, and a round wood table"
              priority
              className="aspect-[4/5] w-full object-cover"
            />
            <figcaption className="absolute right-4 bottom-4 left-4 bg-foam/95 p-4 sm:left-auto sm:max-w-xs">
              <p className="text-[11px] tracking-[0.18em] text-muted uppercase">In the room</p>
              <Link to="/shop?category=Seating" className="mt-1 block font-serif text-2xl hover:text-clay">
                Seating
              </Link>
              <p className="mt-1 text-sm text-muted">A low sofa, a round table, late light</p>
            </figcaption>
          </figure>
        </div>
      </Shell>

      <Shell>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 border-y border-line py-3 text-sm">
          {CATEGORY_ORDER.map((category, index) => (
            <li key={category}>
              <Link to={`/shop?category=${encodeURIComponent(category)}`} className="hover:text-clay">
                <span className="mr-2 text-muted tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                {category}
              </Link>
            </li>
          ))}
        </ul>
      </Shell>

      <Shell className="pt-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.18em] text-muted uppercase">Selected</p>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl">Pieces for this season</h2>
          </div>
          <Link to="/shop" className="hidden text-sm underline underline-offset-4 sm:inline">
            All objects
          </Link>
        </div>
        {loading || !products ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {featured.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </Shell>

      <section className="mt-20 bg-moss text-foam">
        <div className="mx-auto grid max-w-6xl lg:grid-cols-2">
          <CatalogImage
            src={EDITORIAL}
            alt="Living room with an orange armchair, a floor lamp, and a black-and-white rug"
            className="aspect-[4/5] h-full w-full object-cover lg:aspect-auto lg:min-h-[32rem]"
          />
          <div className="flex flex-col justify-center px-6 py-14 sm:px-12">
            <p className="text-xs tracking-[0.2em] text-foam/70 uppercase">The house</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-balance sm:text-5xl">
              Light first. Then the chair it falls on.
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-foam/80">
              Halden edits a small catalog: lamps with a real weight, chairs you can pull across a floor, linen that
              does not shine. The shop you are using is a demonstration. The objects are fictional.
            </p>
            <Link to="/shop?category=Seating" className="mt-8 inline-flex min-h-11 items-center text-sm underline underline-offset-4">
              Browse seating
            </Link>
          </div>
        </div>
      </section>

      <Shell className="pt-16">
        <div className="mb-8">
          <p className="text-xs tracking-[0.18em] text-muted uppercase">By room</p>
          <h2 className="mt-2 font-serif text-4xl sm:text-5xl">Five ways in</h2>
        </div>
        {loading || !products ? (
          <CategorySkeleton />
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {CATEGORY_ORDER.map((category) => {
              const sample = products.find((product) => product.category === category)
              const count = products.filter((product) => product.category === category).length
              return (
                <Link
                  key={category}
                  to={`/shop?category=${encodeURIComponent(category)}`}
                  className="group relative block overflow-hidden bg-paper-deep"
                >
                  {sample?.images[0] ? (
                    <CatalogImage
                      src={sample.images[0]}
                      alt=""
                      className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                    />
                  ) : null}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-3 text-foam">
                    <span className="block font-serif text-2xl">{category}</span>
                    <span className="text-xs tracking-wide text-foam/80">{count} pieces</span>
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </Shell>

      <Shell className="grid gap-10 pt-20 md:grid-cols-3">
        {MATERIALS.map((item) => (
          <article key={item.title}>
            <p className="font-serif text-3xl text-clay">{item.index}</p>
            <h2 className="mt-3 font-serif text-3xl">{item.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
          </article>
        ))}
      </Shell>
    </>
  )
}
