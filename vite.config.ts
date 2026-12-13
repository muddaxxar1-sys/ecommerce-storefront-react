import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Hash routes keep GitHub Pages from needing a server rewrite.
// The base path must match the repository name.
export default defineConfig({
  base: '/ecommerce-storefront-react/',
  plugins: [react(), tailwindcss()],
})
