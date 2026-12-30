import { copyFile, rm, writeFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { build } from 'vite'
import solid from '@solidjs/vite-plugin'
import stylex from '@stylexjs/unplugin'

process.chdir(import.meta.dirname)
const cssOptions = { useCSSLayers: true, lightningcssOptions: { targets: {} } }
await rm('dist', { recursive: true, force: true })

// Preserve modules so importing Button does not pull in the menu, calendar or command palette.
// The matching "solid" export tells Solid's Vite plugin to skip dependency prebundling.
for (const ssr of [false, true]) {
  await build({
    configFile: false,
    plugins: [
      // Both builds need the same class names, only the client writes the CSS.
      ssr ? stylex.raw(cssOptions, { framework: 'vite' }) : stylex.vite(cssOptions),
      solid({ ssr: true }),
    ],
    // UI SDK's default ESM contains DOM calls. Compile its Solid sources for Node.
    ssr: { noExternal: ['@ui-sdk/solid'] },
    build: {
      outDir: ssr ? 'dist/server' : 'dist/client',
      ssr,
      target: 'esnext',
      lib: {
        entry: ssr ? 'src/index.ts' : 'entry.ts',
        formats: ['es'],
        cssFileName: 'styles',
      },
      rolldownOptions: {
        external: [
          /^refractor($|\/)/,
          /^solid-js($|\/)/,
          /^@(solidjs|stylexjs)\//,
          ssr ? /^@ui-sdk\/core/ : /^@ui-sdk\//,
        ],
        experimental: { attachDebugInfo: 'none' },
        output: {
          preserveModules: true,
          // Keep package-manager paths out of the tarball, even with a nested pnpm store.
          entryFileNames({ facadeModuleId: id }) {
            const name = basename(id).replace(/\.[^.]+$/, '.js')
            return id.includes('/@ui-sdk/solid/') ? 'sdk/' + name : name
          },
        },
      },
    },
  })
}

await copyFile('src/page-scrim.css', 'dist/page-scrim.css')
await writeFile('dist/css.d.ts', 'export {}\n')
const sdk = import.meta.resolve('@ui-sdk/solid/package.json')
await copyFile(new URL('./LICENSE', sdk), 'dist/LICENSE-ui-sdk')
