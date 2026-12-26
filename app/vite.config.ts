import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Content-Security-Policy for production builds: only this site's own files may load or run.
 * - 'wasm-unsafe-eval': the meshopt decoder (3D model decompression) is WebAssembly.
 * - blob: three.js unpacks model textures through blob URLs.
 * When payments are added, allow that provider's domains here and nothing wider.
 */
const CSP = [
  "default-src 'none'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self' blob:",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

// Build only: the dev server relies on inline scripts that this policy blocks.
const csp = (): Plugin => ({
  name: 'comet-csp',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
      injectTo: 'head-prepend',
    },
  ],
})

export default defineConfig({
  plugins: [react(), csp()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
    // Keep fonts as files: inlined data: fonts would need a looser policy.
    assetsInlineLimit: 0,
  },
})
