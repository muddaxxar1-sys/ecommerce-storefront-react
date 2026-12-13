# Halden

A portfolio storefront by **Muddassar Raza**. Halden is a fictional house of lighting, seating, textiles, tableware, and apparel. The catalog, cart, and checkout all run in the browser. Nothing is for sale, and no payment is processed.

**Live demo:** [muddaxxar1-sys.github.io/ecommerce-storefront-react](https://muddaxxar1-sys.github.io/ecommerce-storefront-react/)

[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

## Features

- Home page with an editorial hero, category entry points, and featured pieces
- Catalog with search, category and price filters, and sorting, kept in the URL
- Product page with an image gallery, finish or size picker, and stock state
- Cart drawer with quantity updates, persisted in `localStorage`
- Wishlist persisted in `localStorage`
- Checkout form with field-level validation and a confirmation receipt
- No real payments — card numbers are checked in the browser and discarded
- Loading skeletons, empty states, and a responsive layout
- Skip link, labeled controls, dialog focus handling, and visible focus

Routes use a hash (`/#/shop`) so they work on GitHub Pages without a server rewrite.

## Run locally

Requires Node.js 22.

```bash
npm install
npm run dev
```

Open [http://localhost:5173/ecommerce-storefront-react/](http://localhost:5173/ecommerce-storefront-react/).

The dev server uses the same base path as the published site.

```bash
npm run lint
npm run build
npm run preview
```

`npm run build` typechecks with `tsc -b`, then writes the static site to `dist/`.

## Checkout demo

The payment step accepts any future expiry and any 3-digit CVC. This card number passes the check:

```text
4242 4242 4242 4242
```

The order stays in this browser tab. Refreshing the confirmation still shows it until the tab closes or you dismiss the receipt. The card number is not written to storage.

## Project structure

```text
src/
  data/products.json          Fictional catalog
  pages/                      Home, shop, product, wishlist, checkout
  components/                 Header, cart drawer, product cards, form pieces
  providers/                  Catalog load, cart, wishlist
  hooks/                      Context hooks
  lib/                        Money, filters, checkout validation, storage
.github/workflows/deploy.yml  GitHub Pages
```

Product photos are hotlinked from [Unsplash](https://unsplash.com).

## GitHub Pages

The workflow `.github/workflows/deploy.yml` publishes `dist/` on every push to `main`.

In the repository on GitHub:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.

The first run can fail if Pages is still set to deploy from a branch. After switching the source, re-run the failed workflow. The site is served from `/ecommerce-storefront-react/`, which matches `base` in `vite.config.ts`.

## License

[MIT](LICENSE) © 2026 Muddassar Raza
