import { fileURLToPath } from 'node:url'

// Compile the library with the docs for HMR. The consumer tests use the
// packed package instead, so these workspace-only aliases stay local.
const ui = fileURLToPath(new URL('../../packages/ui/src/', import.meta.url))
export const alias = [
  { find: /^emspace$/, replacement: ui + 'index.ts' },
  { find: 'emspace/styles.css', replacement: ui + 'theme.css' },
  { find: 'emspace/page-scrim.css', replacement: ui + 'page-scrim.css' },
  { find: /^#ui\//, replacement: ui },
]

// StyleX resolves defineConsts imports before Vite resolves module IDs.
export const stylexAliases = { '#ui/*': [ui + '*'] }
