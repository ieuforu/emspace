import { fileRoutes } from 'filesystem-routing/vite'
import { defineConfig } from 'vitest/config'
import solid from '@solidjs/vite-plugin'
import stylex from '@stylexjs/unplugin'

export default defineConfig({
  plugins: [
    // Extract styles before Solid compiles JSX.
    stylex.vite({
      // Shared StyleX rules must be available when landing on any lazy route.
      cssInjectionTarget: (file: string) => file.includes('solid-ssr-entry-client'),
      useCSSLayers: true,
      // Match the modern build target. Lowering :dir() to language selectors
      // breaks controls inside a dir="rtl" scope whose language stays English.
      lightningcssOptions: { minify: true, targets: {} },
    }),
    // `extensions` makes @solidjs/vite-plugin also compile the `?pick=` route
    // modules the fileRoutes plugin emits (their ids end in a query string).
    solid({ start: true, extensions: ['.jsx', '.tsx'], diagnostics: true }),
    fileRoutes({ types: true }),
  ],
  optimizeDeps: {
    entries: ['src/App.tsx', 'src/routes/*.tsx'],
    // Keep one shared core for UI SDK's Solid bindings in development.
    exclude: ['@ui-sdk/core'],
  },
  server: {
    port: 3000,
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./vitest-setup.ts'],
    isolate: false,
  },
  build: {
    target: 'esnext',
    assetsInlineLimit: 0,
  },
})
