import { fileRoutes } from 'filesystem-routing/vite'
import { defineConfig } from 'vite'
import solid from '@solidjs/vite-plugin'
import stylex from '@stylexjs/unplugin'
import { alias, stylexAliases } from './ui-alias.ts'

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  resolve: { alias },
  plugins: [
    {
      name: 'emspace-skill',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.url?.split('?')[0] !== server.config.base + 'emspace-skill.zip') return next()
          try {
            const { createSkill } = await server.ssrLoadModule('/skill.ts')
            const data = await createSkill()
            res.setHeader('Content-Type', 'application/zip')
            res.setHeader('Cache-Control', 'no-store')
            res.end(data)
          } catch (error) {
            next(error)
          }
        })
      },
    },
    // Extract styles before Solid compiles JSX.
    stylex.vite({
      aliases: stylexAliases,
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
    include: ['fflate'],
    entries: ['src/App.tsx', 'src/routes/*.tsx'],
    // Keep one shared core for UI SDK's Solid bindings in development.
    exclude: ['@ui-sdk/core'],
  },
  server: {
    port: 3000,
    // Collect the calendar's StyleX rules before its first open. Server-side
    // warmup keeps the calendar code out of the initial browser requests.
    warmup: { ssrFiles: ['../../packages/ui/src/DatePickerCalendar.tsx'] },
  },
  build: {
    target: 'esnext',
    license: { fileName: 'third-party-licenses.md' },
    assetsInlineLimit: 0,
  },
})
