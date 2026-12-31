import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { extname, join, resolve } from 'node:path'
import { chromium } from 'playwright'
import { catalog } from '../apps/docs/src/catalog/directory.ts'

const root = resolve(import.meta.dirname, '..')
const { unzipSync, strFromU8 } = createRequire(join(root, 'apps/docs/package.json'))('fflate')
const { name, version } = JSON.parse(await readFile(join(root, 'packages/ui/package.json'), 'utf8'))
const files = unzipSync(await readFile(join(root, 'dist', name + '-' + version + '-site.zip')))
const prefix = (process.env.SITE_BASE || '/').replace(/\/$/, '')
const mime = {
  '.zip': 'application/zip',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.html': 'text/html',
}
// Serve only files present in the ZIP. Directory redirects must preserve queries.
const server = createServer((req, res) => {
  const { pathname, search } = new URL(req.url, 'http://localhost')
  if (!pathname.startsWith(prefix + '/')) {
    res.writeHead(404).end()
    return
  }
  const path = pathname.slice(prefix.length + 1)
  if (files[path + '/index.html']) {
    res.writeHead(301, { location: pathname + '/' + search }).end()
    return
  }
  const key = pathname.endsWith('/') ? path + 'index.html' : path
  if (!Object.hasOwn(files, key)) {
    res.writeHead(404, { 'content-type': 'text/html' }).end(files['404.html'])
    return
  }
  res.writeHead(200, { 'content-type': mime[extname(key)] ?? 'text/plain' }).end(files[key])
})
const browser = await chromium.launch()
try {
  await new Promise((resolve, reject) => server.on('error', reject).listen(0, '127.0.0.1', resolve))
  const base = 'http://127.0.0.1:' + server.address().port + prefix
  const page = await browser.newPage()
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (response) => {
    if (!response.ok() && response.status() !== 301 && response.url() !== base + '/missing') {
      errors.push(response.url())
    }
  })
  for (const path of [
    '/',
    '/tokens',
    '/typography',
    '/motion',
    '/craft',
    '/agents',
    '/patterns',
    '/playground',
    '/projects',
    '/ui?component=DatePicker',
    '/examples?example=metrics',
  ]) {
    const response = await page.goto(base + path)
    assert.equal(response.status(), 200, path)
    await page.locator('main h1').first().waitFor({ state: 'attached' })
    assert.doesNotMatch(await page.title(), /Page not found/, path)
    if (path === '/') {
      assert.equal(
        await page.locator('meta[property="og:image"]').getAttribute('content'),
        (process.env.SITE_ORIGIN || '').replace(/\/$/, '') + prefix + '/brand/social.png',
      )
      assert.equal(await page.locator('.ds-brand').getAttribute('href'), prefix + '/')
      assert.equal(
        await page.locator('#site-nav a[href*="npmjs.com/package/"]').getAttribute('href'),
        `https://www.npmjs.com/package/${name}/v/${version}`,
      )
      await page.getByRole('link', { name: 'Explore components' }).click()
      await page.getByRole('heading', { name: 'Button', exact: true }).first().waitFor()
      assert.ok(new URL(page.url()).pathname.startsWith(prefix + '/ui'))
    } else {
      assert.equal(await page.locator('#site-nav [aria-current=page]').count(), 1, path)
    }
    if (path === '/agents') {
      await page.getByText(`npm install ${name}@${version}`, { exact: true }).waitFor()
      const link = page.getByRole('link', { name: 'Download skill' })
      const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
      assert.equal(download.suggestedFilename(), 'emspace-skill.zip')
      const zip = await readFile(await download.path())
      assert.ok(zip.equals(await readFile(join(root, 'dist/emspace-skill.zip'))))
      const skill = unzipSync(zip)
      assert.ok(skill['emspace/SKILL.md'])
      const folder = 'emspace/references/'
      const index = strFromU8(skill[folder + 'catalog.md'])
      assert.equal(index.split('\n', 1)[0], `# Emspace · ${version}`)
      const refs = Object.keys(skill).filter((key) => key.startsWith(folder + 'components/'))
      assert.equal(refs.length, catalog.length)
      for (const { name: component } of catalog) {
        const file = `components/${component}.md`
        assert.ok(index.includes(`[${component}](${file})`), file)
        const entry = skill[folder + file]
        assert.ok(entry, file)
        assert.equal(strFromU8(entry).split('\n', 1)[0], `# ${component} · ${name}@${version}`)
      }
    }
    if (path === '/projects') {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.getByRole('button', { name: 'Navigation' }).click()
      await page.getByRole('link', { name: 'Projects', exact: true }).first().waitFor()
      assert.equal(await page.locator('#site-nav [aria-current=page]').innerText(), 'Projects')
      await page.setViewportSize({ width: 1280, height: 720 })
    }
    if (path.startsWith('/ui')) {
      await page.getByRole('heading', { name: 'DatePicker', exact: true }).first().waitFor()
    }
  }
  await page.getByRole('tab', { name: 'Metrics', selected: true }).waitFor()
  await page.getByRole('tab', { name: 'Journal' }).click()
  await page.reload()
  await page.getByRole('tab', { name: 'Journal', selected: true }).waitFor()
  assert.equal((await page.goto(base + '/missing')).status(), 404)
  await page.getByRole('link', { name: 'Back home' }).click()
  await page.waitForURL(base + '/')
  assert.deepEqual(errors, [])
  console.log('Static ZIP passed: 11 routes, deep links, refresh and 404 recovery')
} finally {
  await browser.close()
  server.close()
}
