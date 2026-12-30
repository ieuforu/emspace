import assert from 'node:assert/strict'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const { zipSync } = createRequire(join(root, 'apps/docs/package.json'))('fflate')
const ui = JSON.parse(await readFile(join(root, 'packages/ui/package.json'), 'utf8'))
const name = ui.name + '-' + ui.version
const output = join(root, 'dist')
// Serve each route without relying on an SPA fallback or an SSR process.
const site = join(root, 'apps/docs/dist/client')
const files = {}
for (const path of await readdir(site, { recursive: true, withFileTypes: true })) {
  if (!path.isFile() || path.name.startsWith('.')) continue
  const full = join(path.parentPath, path.name)
  const key = full.slice(site.length + 1).replaceAll('\\', '/')
  assert.match(
    key,
    /^(index\.html|emspace-skill\.zip|third-party-licenses\.md|(assets|brand)\/[\w.-]+\.(css|js|svg|png|woff2))$/,
  )
  files[key] = await readFile(full)
}
assert.match(files['third-party-licenses.md'].toString(), /@ui-sdk\/solid/)
files['LICENSE'] = await readFile(join(root, 'LICENSE'))
files['brand/social.png'] = await readFile(join(root, 'docs/brand/social.png'))
const base = process.env.SITE_BASE || '/'
assert.match(base, /^\/(?:[a-zA-Z0-9_-]+\/)*$/, 'Expected a base path like /emspace/')
let image = base + 'brand/social.png'
if (process.env.SITE_ORIGIN) {
  const url = new URL(process.env.SITE_ORIGIN)
  assert.ok(
    url.protocol === 'https:' && url.href === url.origin + '/',
    'Expected an HTTPS origin without a path, query or credentials',
  )
  image = url.origin + image
}
const shell = files['index.html'].toString()
assert.ok(shell.includes('</head>'))
const meta =
  '<meta property="og:image" content="' +
  image +
  '"><meta name="twitter:image" content="' +
  image +
  '">'
const html = Buffer.from(shell.replace('</head>', meta + '</head>'))
files['index.html'] = html
files['404.html'] = html
for (const file of await readdir(join(root, 'apps/docs/src/routes'))) {
  if (file === 'index.tsx' || file === '[...404].tsx' || !file.endsWith('.tsx')) continue
  assert.match(file, /^[a-z-]+\.tsx$/)
  files[file.slice(0, -4) + '/index.html'] = html
}
const zip = zipSync(files, { mtime: new Date(2000, 0, 1) })
await mkdir(output, { recursive: true })
await writeFile(join(output, name + '-site.zip'), zip)
