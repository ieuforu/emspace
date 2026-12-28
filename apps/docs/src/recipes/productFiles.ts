import type { Product } from './products'
import type { SourceFile } from '../studio/SourceFiles'

// This module is loaded only on request. Export the original files, never the
// rendered DOM, which may contain a reader's notes or a local file name.
const raw = import.meta.glob<string>(
  [
    './Journal.tsx',
    './AudioDeck.tsx',
    './Metrics.tsx',
    './Store.tsx',
    './Journal.css',
    './AudioDeck.css',
    './Metrics.css',
    './Store.css',
    './themes.ts',
    './Frame.css',
    './fuji.svg',
  ],
  { query: '?raw', import: 'default', eager: true },
)

export function productFiles(product: Product): SourceFile[] {
  const component = product.component
  const names = [component + '.tsx', component + '.css', 'themes.ts', 'Frame.css']
  if (product.value === 'journal') names.push('fuji.svg')
  const entry = [
    "import 'emspace/styles.css'",
    "import './Frame.css'",
    'import { ' + component + " } from './" + component + "'",
    '',
    'export default function Example() {',
    '  return <div class="recipes"><' +
      component +
      (product.value === 'audio' ? ' active' : '') +
      ' /></div>',
    '}',
    '',
  ].join('\n')
  return [
    ...names.map((name) => ({ name, source: raw['./' + name] })),
    { name: 'Example.tsx', source: entry },
  ]
}
