import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { readCatalog } from './read-catalog.mjs'

const root = resolve(import.meta.dirname, '..')
const ui = JSON.parse(await readFile(join(root, 'packages/ui/package.json'), 'utf8'))
const temp = await mkdtemp(join(tmpdir(), 'emspace-consumer-'))
const archive = join(temp, 'emspace.tgz')

function pnpm(cwd, ...args) {
  execFileSync('pnpm', args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' })
}

async function install(name) {
  // No workspace links, source aliases, or node_modules from a previous run.
  const dir = join(temp, name)
  for (const file of ['package.json', 'tsconfig.json', 'vite.config.ts', 'src']) {
    await cp(join(root, 'examples', name, file), join(dir, file), { recursive: true })
  }
  if (name === 'vite-solid') {
    await cp(join(root, 'examples', name, 'index.html'), join(dir, 'index.html'))
  }
  await cp(archive, join(dir, 'emspace.tgz'))
  pnpm(dir, 'install', '--prefer-offline', '--ignore-scripts')
  const installed = JSON.parse(
    await readFile(join(dir, 'node_modules/emspace/package.json'), 'utf8'),
  )
  assert.equal(installed.name, ui.name)
  assert.equal(installed.version, ui.version)
  pnpm(dir, 'run', 'typecheck')
  pnpm(dir, 'run', 'build')
  return dir
}

// Download through the same UI a reader uses and run all four exports in the
// isolated Vite consumer. A successful ZIP alone says nothing about its imports.
async function checkExampleDownloads(page, rootUrl, dir) {
  const { unzipSync } = createRequire(join(root, 'apps/docs/package.json'))('fflate')
  const products = ['Journal', 'Audio', 'Metrics', 'Store']
  const button = (name) => page.getByRole('button', { name, exact: true })
  await page.goto(rootUrl + 'patterns')
  await page.getByText('View note source', { exact: true }).click()
  const [notesDownload] = await Promise.all([
    page.waitForEvent('download'),
    button('Download ZIP').click(),
  ])
  const notes = unzipSync(await readFile(await notesDownload.path()))
  const names = ['NoteWorkspace.tsx', 'NoteEditor.tsx', 'QueryTools.tsx']
  assert.deepEqual(Object.keys(notes).sort(), names.sort())
  for (const name of names) {
    const original = await readFile(join(root, 'apps/docs/src/patterns', name))
    assert.ok(original.equals(notes[name]), name)
  }
  console.log('Studio notes source archive passed')
  for (const product of products) {
    const id = product.toLowerCase()
    await page.goto(rootUrl + 'examples?example=' + id)
    await page.getByRole('tab', { name: product, selected: true }).waitFor()
    await button('View source').click()
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      button('Download ZIP').click(),
    ])
    assert.equal(download.suggestedFilename(), 'emspace-' + id + '.zip')
    const files = unzipSync(await readFile(await download.path()))
    const folder = join(dir, 'src', id)
    await mkdir(folder)
    for (const [name, bytes] of Object.entries(files)) {
      assert.match(name, /^[a-zA-Z]+\.(tsx?|css|svg)$/)
      assert.ok(bytes.length > 0, name)
      await writeFile(join(folder, name), bytes)
    }
  }
  await writeFile(
    join(dir, 'src/main.tsx'),
    [
      "import {render} from '@solidjs/web'",
      ...products.map((name) => 'import ' + name + " from './" + name.toLowerCase() + "/Example'"),
      "render(() => <><Journal/><Audio/><Metrics/><Store/></>, document.getElementById('app')!)",
    ].join('\n'),
  )
  pnpm(dir, 'run', 'typecheck')
  pnpm(dir, 'run', 'build')
  const server = await preview({ root: dir, preview: { host: '127.0.0.1', port: 0 } })
  try {
    await page.goto(server.resolvedUrls.local[0])
    await button('Next page').click()
    await button('First page').waitFor()
    assert.ok(await page.locator('.offprint img').evaluate((el) => el.naturalWidth > 0))
    await button('Loop').click()
    assert.equal(await button('Loop').getAttribute('aria-pressed'), 'true')
    await page.getByRole('combobox', { name: 'Reporting period' }).selectOption('7')
    await page.getByRole('slider', { name: 'Daily sessions' }).waitFor()
    assert.equal(await page.locator('.metrics input[type=range]').getAttribute('max'), '6')
    await button('Peach & Ginger').click()
    await page.getByRole('button', { name: /^Add to bag/ }).click()
    await page.getByRole('dialog', { name: 'Your bag (1)' }).waitFor()
    console.log('4 downloaded product examples passed')
  } finally {
    await server.close()
  }
}

// Check the code users actually copy against the tarball's declarations.
// Keep these files outside the entry graph for the Button-only bundle check.
async function checkSnippets(browser, dir) {
  const server = await preview({
    root: join(root, 'apps/docs'),
    preview: { host: '127.0.0.1', port: 0 },
  })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(8000)
  try {
    const { unzipSync, strFromU8 } = createRequire(join(root, 'apps/docs/package.json'))('fflate')
    const skill = unzipSync(await readFile(join(root, 'apps/docs/dist/client/emspace-skill.zip')))
    const index = strFromU8(skill['emspace/references/catalog.md'])
    const command = index.split('\n').find((line) => line.startsWith('npm install '))
    assert.equal(command, `npm install ${ui.name}@${ui.version}`)
    let count = 0
    for await (const { name, source, usage, keyboard } of readCatalog(
      page,
      server.resolvedUrls.local[0],
    )) {
      const entry = strFromU8(skill['emspace/references/components/' + name + '.md'])
      assert.ok(entry.includes(source) && entry.includes(usage), name)
      if (keyboard) assert.ok(entry.includes(keyboard), name)
      await writeFile(join(dir, 'src', name + '.tsx'), source)
      count++
    }
    assert.equal(count, 43)
    pnpm(dir, 'run', 'typecheck')
    console.log(count, 'catalog snippets passed')
    await checkExampleDownloads(page, server.resolvedUrls.local[0], dir)
  } finally {
    await page.close()
    await server.close()
  }
}

async function checkButton(page, url) {
  await page.goto(url)
  const button = page.getByRole('button', { name: 'Use dark mode' })
  const canvas = page.locator('main')
  const color = () => canvas.evaluate((el) => getComputedStyle(el).backgroundColor)
  const light = await color()
  await button.click()
  await page.getByRole('button', { name: 'Use light mode' }).waitFor()
  const dark = await color()
  assert.notEqual(dark, light, 'Theme colors should follow data-theme')
  await canvas.evaluate((el) => {
    el.dataset.scheme = 'dark'
    delete el.dataset.theme
  })
  assert.equal(await color(), dark, 'Legacy data-scheme should still apply the same dark theme')
}

async function checkCommand(page, url, dev) {
  // Hold back client modules. The button must exist in the streamed HTML
  // and the very same DOM node must respond to clicks after hydration.
  const gate = Promise.withResolvers()
  let serverButton
  let commandChunk = false
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() === 'script') {
      if (route.request().url().includes('/CommandContent-')) commandChunk = true
      await gate.promise
    }
    await route.continue()
  })
  try {
    await page.goto(url, { waitUntil: 'commit' })
    serverButton = await page.getByRole('button', { name: 'Switch workspace' }).elementHandle()
    await page.getByRole('heading', { name: 'Personal' }).waitFor()
  } finally {
    gate.resolve()
  }
  await page.waitForLoadState()
  if (!dev) assert.equal(commandChunk, false, 'Command code loaded before opening')
  await serverButton.click()
  const search = page.getByRole('combobox', { name: 'Choose a workspace' })
  await search.fill('Stu')
  await page.getByRole('option', { name: 'Studio' }).waitFor()
  await search.press('Enter')
  await page.getByRole('heading', { name: 'Studio' }).waitFor()
  if (!dev) assert.ok(commandChunk, 'Command must load a separate chunk on first open')
}

async function verify(browser, dir, ssr, dev = false) {
  // Run the example's own installed Vite and config, not the repository's.
  const require = createRequire(join(dir, 'package.json'))
  const vite = await import(pathToFileURL(require.resolve('vite')).href)
  const host = { host: '127.0.0.1', port: 0 }
  const server = dev
    ? await (await vite.createServer({ root: dir, server: host })).listen()
    : await vite.preview({ root: dir, preview: host })
  const page = await browser.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || /hydration mismatch/i.test(m.text())) errors.push(m.text())
  })
  try {
    const url = server.resolvedUrls.local[0]
    if (ssr) await checkCommand(page, url, dev)
    else await checkButton(page, url)
    const button = page.locator('main > button')
    assert.equal((await button.boundingBox()).height, 32, 'Missing component or theme CSS')
    assert.deepEqual(errors, [])
    console.log(
      ssr ? 'Solid SSR + hydration + Command' : 'Vite client + Button',
      dev ? 'dev' : 'production',
      'passed',
    )
  } finally {
    await page.close()
    await server.close()
  }
}

try {
  if (process.argv.includes('--packed')) {
    await cp(join(root, 'dist', ui.name + '-' + ui.version + '.tgz'), archive)
  } else {
    pnpm(join(root, 'packages/ui'), 'pack', '--silent', '--out', archive)
  }
  const browser = await chromium.launch()
  try {
    const client = await install('vite-solid')
    const assets = join(client, 'dist/assets')
    for (const file of await readdir(assets)) {
      if (file.endsWith('.js')) {
        // Check all emitted JS, including any unreachable lazy chunks.
        assert.doesNotMatch(
          await readFile(join(assets, file), 'utf8'),
          /Search commands|Select date|Previous month/,
        )
      }
    }
    await verify(browser, client, false)
    await verify(browser, client, false, true)
    await checkSnippets(browser, client)
    const ssr = await install('solid-start')
    await verify(browser, ssr, true)
    await verify(browser, ssr, true, true)
  } finally {
    await browser.close()
  }
} finally {
  await rm(temp, { force: true, recursive: true })
}
