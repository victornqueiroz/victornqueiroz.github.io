import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Served under https://victornqueiroz.github.io/outfit/ in production,
// but also works standalone. Base is relative so both work.
export default defineConfig({
  base: './',
  // Fixed port so the dev origin never changes. IndexedDB is scoped per
  // origin (host + port), so a stable port keeps your added items across
  // rebuilds and restarts. strictPort makes Vite fail rather than silently
  // drift to another port (which would look like a fresh, empty database).
  server: { port: 5173, strictPort: true },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png', 'icons/favicon.svg'],
      manifest: {
        name: 'Closet',
        short_name: 'Closet',
        description: 'Your wardrobe and outfits, in your pocket.',
        theme_color: '#1c1a17',
        background_color: '#f4f1ea',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
