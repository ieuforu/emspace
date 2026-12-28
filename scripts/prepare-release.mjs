import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const { zipSync } = createRequire(join(root, 'apps/docs/package.json'))('fflate')
const ui = JSON.parse(await readFile(join(root, 'packages/ui/package.json'), 'utf8'))
const name = ui.name + '-' + ui.version
const output = join(root, 'dist')
const archive = join(output, name + '.tgz')
const license = await readFile(join(root, 'LICENSE'))
const tar = (...args) => execFileSync('tar', args, { encoding: 'utf8' })
const entries = tar('-tzf', archive).trim().split(/\r?\n/)
for (const file of entries) {
  assert.match(
    file,
    /^package\/(README\.md|LICENSE|package\.json|dist\/(LICENSE-ui-sdk|[\w./-]+\.(js|css|d\.ts)))$/,
  )
  assert.ok(!file.includes('..') && !file.includes('node_modules'), file)
}
const packed = JSON.parse(tar('-xOf', archive, 'package/package.json'))
assert.equal(packed.name, 'emspace')
assert.equal(packed.repository.url, 'git+https://github.com/ieuforu/emspace.git')
assert.equal(packed.repository.directory, 'packages/ui')
assert.equal(packed.publishConfig.registry, 'https://registry.npmjs.org/')
assert.equal(packed.version, ui.version)
assert.match(packed.version, /^\d+\.\d+\.\d+-alpha\.\d+$/)
assert.equal(packed.publishConfig.tag, 'alpha')
assert.equal(packed.license, 'MIT')
assert.equal(tar('-xOf', archive, 'package/LICENSE'), license.toString())
assert.match(tar('-xOf', archive, 'package/dist/LICENSE-ui-sdk'), /Apache License/)
for (const conditions of Object.values(packed.exports)) {
  for (const path of Object.values(conditions)) {
    assert.ok(entries.includes(path.replace(/^\.\//, 'package/')), path)
  }
}

// Serve each route without relying on an SPA fallback or an SSR process.
const site = join(root, 'apps/docs/dist/client')
const files = {}
for (const path of await readdir(site, { recursive: true, withFileTypes: true })) {
  if (!path.isFile() || path.name.startsWith('.')) continue
  const full = join(path.parentPath, path.name)
  const key = full.slice(site.length + 1).replaceAll('\\', '/')
  assert.match(
    key,
    /^(index\.html|third-party-licenses\.md|(assets|brand)\/[\w.-]+\.(css|js|svg|png|woff2))$/,
  )
  files[key] = await readFile(full)
}
assert.match(files['third-party-licenses.md'].toString(), /@ui-sdk\/solid/)
files['LICENSE'] = license
files['brand/social.png'] = await readFile(join(root, 'docs/brand/social.png'))
let image = '/brand/social.png'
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
await writeFile(join(output, name + '-site.zip'), zip)
const digest = (data) => createHash('sha256').update(data).digest('hex')
const sums =
  digest(await readFile(archive)) +
  '  ' +
  name +
  '.tgz\n' +
  digest(zip) +
  '  ' +
  name +
  '-site.zip\n'
await writeFile(join(output, 'SHA256SUMS'), sums)
console.log(sums)
