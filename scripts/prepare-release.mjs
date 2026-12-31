import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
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
const install = `npm install ${packed.name}@${packed.version}`
const readme = tar('-xOf', archive, 'package/README.md')
assert.ok(
  readme.split(/\r?\n/).includes(install),
  'Check the installation command in the npm README',
)
for (const file of ['README.md', 'README.en.md', 'packages/ui/GUIDE.md']) {
  const text = await readFile(join(root, file), 'utf8')
  assert.ok(text.split(/\r?\n/).includes(install), `Check the installation command in ${file}`)
}
assert.equal(tar('-xOf', archive, 'package/LICENSE'), license.toString())
assert.match(tar('-xOf', archive, 'package/dist/LICENSE-ui-sdk'), /Apache License/)
for (const conditions of Object.values(packed.exports)) {
  for (const path of Object.values(conditions)) {
    assert.ok(entries.includes(path.replace(/^\.\//, 'package/')), path)
  }
}

let sums = ''
for (const file of [name + '.tgz', name + '-site.zip', 'emspace-skill.zip']) {
  const data = await readFile(join(output, file))
  sums += createHash('sha256').update(data).digest('hex') + '  ' + file + '\n'
}
await writeFile(join(output, 'SHA256SUMS'), sums)
console.log(sums)
