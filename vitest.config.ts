import { defineConfig } from 'vitest/config'
import solid from '@solidjs/vite-plugin'
import stylex from '@stylexjs/unplugin'
import { alias, stylexAliases } from './apps/docs/ui-alias.ts'

export default defineConfig({
  plugins: [stylex.vite({ aliases: stylexAliases, useCSSLayers: true }), solid()],
  resolve: { alias },
  test: {
    include: [
      'packages/ui/src/**/*.{spec,test}.{ts,tsx}',
      'apps/docs/src/**/*.{spec,test}.{ts,tsx}',
    ],
    environment: 'jsdom',
    // Keep SDK contexts on the browser runtime used by the component tests.
    server: { deps: { inline: ['@ui-sdk/solid'] } },
    globals: false,
    setupFiles: ['./vitest-setup.ts'],
    isolate: false,
  },
})
