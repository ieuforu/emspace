import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'
import { preview } from 'vite'
import { checkCatalog, checkTouchCatalog } from './catalog.mjs'
import { checkTheme } from './theme.mjs'
import { checkAgents } from './agents.mjs'
import { checkCraft } from './craft.mjs'
import { checkSdk } from './sdk.mjs'
import { checkPageScrim } from './page-scrim.mjs'
import { checkMotion, checkProgressDirection, checkDrawerDirection } from './motion.mjs'

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const available = { chromium, webkit, firefox }
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(available)
for (const name of names) assert.ok(Object.hasOwn(available, name), 'Unknown browser ' + name)
// On macOS Firefox needs a profile root even when Playwright passes -profile.
async function launch(engine) {
  if (engine !== firefox || process.platform !== 'darwin') {
    return engine.launch({ timeout: 30000 })
  }
  const home = await mkdtemp(join(tmpdir(), 'emspace-firefox-'))
  const cleanup = () => rm(home, { recursive: true, force: true })
  try {
    await mkdir(join(home, 'Library/Application Support/Firefox/Profiles'), { recursive: true })
    // macOS adds a deny-delete ACL when the file chooser creates Documents itself.
    await mkdir(join(home, 'Documents'))
    await mkdir(join(home, 'Downloads'))
    await mkdir(join(home, 'Library/Caches/Firefox'), { recursive: true })
    const browser = await engine.launch({
      timeout: 30000,
      env: { ...process.env, HOME: home, CFFIXED_USER_HOME: home, TMPDIR: home },
    })
    browser.once('disconnected', cleanup)
    return browser
  } catch (error) {
    await cleanup()
    throw error
  }
}

const server = process.env.USE_DEV_SERVER
  ? null
  : await preview({
      root: fileURLToPath(new URL('../apps/docs/', import.meta.url)),
      preview: { host: '127.0.0.1', port: 0, open: false },
    })
const root = server?.resolvedUrls.local[0] ?? 'http://127.0.0.1:3000/'
try {
  for (const name of names) {
    const engine = available[name]
    const browser = await launch(engine)
    try {
      console.log(engine.name(), browser.version())
      await checkTheme(browser, root)
      await verify(browser)
      if (engine === webkit) {
        await checkTouchCatalog(browser, root)
        await checkPageScrim(browser, root)
      }
      console.log(name, 'passed')
    } finally {
      await browser.close()
    }
  }
} finally {
  await server?.close()
}

async function verify(browser) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 820 } })
  page.setDefaultTimeout(4500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const role = (type, name) => page.getByRole(type, { name, exact: true })
  const button = (name) => role('button', name)
  const tab = (name) => role('tab', name)
  const press = (key) => page.keyboard.press(key)
  const closed = () =>
    page.locator('dialog, [popover]:popover-open').first().waitFor({ state: 'detached' })
  async function fitsPage() {
    const { scroll, layout } = await page.evaluate(() => ({
      scroll: document.body.scrollWidth,
      layout: document.body.clientWidth,
    }))
    assert.ok(
      scroll <= layout && layout <= page.viewportSize().width,
      JSON.stringify({ scroll, layout, url: page.url() }),
    )
  }
  async function fitsLargeType() {
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    try {
      await fitsPage()
    } finally {
      await page.evaluate(() => document.documentElement.style.removeProperty('font-size'))
    }
  }
  async function audit() {
    await page.evaluate(() =>
      Promise.allSettled(
        document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations !== Infinity)
          .map((a) => a.finished),
      ),
    )
    if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: axe })
    const violations = await page.evaluate(async () =>
      (await window.axe.run()).violations.map((rule) => [rule.id, rule.nodes.map((n) => n.target)]),
    )
    assert.deepEqual(violations, [])
  }
  async function checkCorners(panel, selector, expectedInset = 4) {
    const { outer, inner, inset } = await panel.evaluate((el, child) => {
      const style = getComputedStyle(el)
      return {
        outer: parseFloat(style.borderTopLeftRadius),
        inner: parseFloat(getComputedStyle(el.querySelector(child)).borderTopLeftRadius),
        inset: parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth),
      }
    }, selector)
    assert.equal(inset, expectedInset)
    assert.equal(outer, inner + inset)
  }
  async function visiblePanel(panel) {
    await panel.waitFor()
    await panel.evaluate((el) =>
      Promise.allSettled(
        el
          .getAnimations()
          .filter((animation) => animation.effect.getTiming().iterations !== Infinity)
          .map((animation) => animation.finished),
      ),
    )
    const rect = await panel.boundingBox()
    const { width, height } = page.viewportSize()
    assert.ok(
      rect.width > 0 &&
        rect.height > 0 &&
        rect.x >= -1 &&
        rect.y >= -1 &&
        rect.x + rect.width <= width + 1 &&
        rect.y + rect.height <= height + 1,
      JSON.stringify(rect),
    )
  }
  // A cold deep link must load all StyleX styles without first visiting home.
  await page.goto(root + 'ui?component=Button')
  await button('Follow').waitFor()
  assert.equal((await button('Follow').boundingBox()).height, 32)
  const follow = button('Follow')
  const pressScale = async (target) =>
    target.evaluate(async (el) => {
      await Promise.allSettled(
        el
          .getAnimations({ subtree: true })
          .filter((animation) => animation.transitionProperty === 'transform')
          .map((animation) => animation.finished),
      )
      const transform = getComputedStyle(el, '::after').transform
      return transform === 'none' ? 1 : new DOMMatrix(transform).m11
    })
  await follow.hover()
  const hitArea = await follow.boundingBox()
  await page.mouse.down()
  assert.ok(Math.abs((await pressScale(follow)) - 0.975) < 0.001)
  assert.deepEqual(await follow.boundingBox(), hitArea)
  await page.mouse.up()
  const following = button('Following')
  assert.equal(await pressScale(following), 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await following.hover()
  await page.mouse.down()
  assert.equal(await pressScale(following), 1)
  await page.mouse.up()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await role('link', 'Emspace').click()
  await role('heading', 'Emspace').waitFor()
  assert.equal(await page.title(), 'Emspace · Design system for Solid 2')
  await page
    .locator('.ds-brand img, h1 img')
    .evaluateAll((images) => Promise.all(images.map((image) => image.decode())))
  const favicon = await page.locator('link[rel=icon]').getAttribute('href')
  assert.equal(favicon, '/brand/favicon.svg')
  assert.equal((await page.request.get(new URL(favicon, root).href)).status(), 200)
  await audit()
  await button('Dark mode').click()
  await audit()
  await button('Light mode').click()
  const foundations = button('Foundations')
  const focused = (el) => el.evaluate((node) => document.activeElement === node)
  await foundations.press('Enter')
  const macWebKit = process.platform === 'darwin' && browser.browserType() === webkit
  await press(macWebKit ? 'Alt+Tab' : 'Tab')
  assert.ok(await focused(role('link', 'Tokens')))
  await press('Escape')
  assert.ok(await focused(foundations))
  assert.equal(await foundations.getAttribute('aria-expanded'), 'false')
  await foundations.click()
  await button('Examples').click()
  assert.equal(await foundations.getAttribute('aria-expanded'), 'false')
  await role('heading', 'Emspace').click()
  assert.equal(await button('Examples').getAttribute('aria-expanded'), 'false')
  await foundations.click()
  for (const width of [320, 390, 576, 768, 861, 960, 961, 1024, 1121, 1280]) {
    await page.setViewportSize({ width, height: 820 })
    await fitsPage()
    if (width === 320) {
      await button('Navigation').press('Enter')
      await page.waitForSelector('#site-nav a:focus')
      assert.ok(await role('link', 'Typography').isVisible())
      await press('Escape')
      assert.ok(await focused(button('Navigation')))
    }
    if (width > 960) {
      assert.ok(await foundations.isVisible())
      assert.equal(await foundations.getAttribute('aria-expanded'), 'false')
    }
  }
  await role('link', 'Explore components').click()
  await button('Follow').waitFor()
  await button('Follow').click()
  assert.equal(await button('Following').getAttribute('aria-pressed'), 'true')
  // Capture the copy request without writing to the system clipboard.
  const captureClipboard = () =>
    page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (value) => {
            window.copied = value
          },
        },
      }),
    )
  await captureClipboard()
  const source = page.locator('.cat-code')
  assert.ok(await source.isHidden())
  await button('Copy code').click()
  assert.equal(await page.evaluate(() => window.copied), await source.textContent())
  assert.ok(await source.isHidden())
  await button('Code').press('Enter')
  await source.waitFor()
  await audit()
  await role('combobox', 'Tone').selectOption('ghost')
  assert.match(await page.locator('.cat-code code').textContent(), /tone="ghost"/)
  await button('Code').click()
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new Error('Clipboard unavailable')
    }
  })
  await button('Copy code').click()
  await source.waitFor()
  assert.equal(await page.evaluate(() => getSelection().toString()), await source.textContent())
  await button('Reset').click()
  await button('Follow').waitFor()
  await button('Use jade').click()
  await button('Customize').click()
  await role('combobox', 'Density').selectOption('comfortable')
  await role('combobox', 'Typeface').selectOption('serif')
  await role('combobox', 'Corners').selectOption('round')
  await role('combobox', 'Material').selectOption('tactile')
  await page.reload()
  await page
    .locator(
      '[data-density="comfortable"][data-accent="jade"][data-font="serif"][data-radius="round"][data-material="tactile"]',
    )
    .waitFor()
  await button('Follow').waitFor()
  assert.equal((await button('Follow').boundingBox()).height, 44)
  await button('Customize').click()
  await button('Reset theme').click()
  await button('Customize').click()
  assert.equal((await button('Follow').boundingBox()).height, 32)
  await audit()
  // Start typing before the separate Command module has arrived.
  const searchLibrary = role('combobox', 'Search library')
  const moduleGate = Promise.withResolvers()
  const chunk = /\/CommandContent(?:-[\w-]+\.js|\.tsx)(?:\?.*)?$/
  await page.route(
    chunk,
    async (route) => {
      await moduleGate.promise
      await route.continue()
    },
    { times: 1 },
  )
  try {
    await press('Control+k')
    await page.locator('dialog input[aria-busy="true"]:focus').waitFor()
    await page.keyboard.type('overlays')
  } finally {
    moduleGate.resolve()
  }
  await searchLibrary.waitFor()
  assert.equal(await searchLibrary.inputValue(), 'overlays')
  assert.ok(await searchLibrary.evaluate((el) => el === document.activeElement))
  await role('option', 'Command Overlays').waitFor()
  assert.equal(await role('option', 'DatePicker Inputs').count(), 0)
  await press('Escape')
  assert.equal(await searchLibrary.inputValue(), '')
  await press('Escape')
  await closed()
  await press('Control+k')
  await searchLibrary.fill('DatePicker')
  await press('Enter')
  await role('heading', 'DatePicker').waitFor()
  assert.equal(new URL(page.url()).searchParams.get('component'), 'DatePicker')
  await closed()
  await page.goBack()
  await role('heading', 'Button').waitFor()
  // Navigate every public example through its real compact directory.
  await page.setViewportSize({ width: 320, height: 680 })
  const directory = role('combobox', 'Choose component')
  const components = await directory.locator('option').allTextContents()
  assert.equal(components.length, 43)
  for (const component of components) {
    await directory.selectOption(component)
    await role('heading', component).first().waitFor()
    await page.locator('.cat-stage').waitFor()
    await checkCatalog(page, component, visiblePanel)
    await checkSdk(page, component, audit, visiblePanel)
    if (component === 'Command') {
      const trigger = button('Open commands')
      await trigger.focus()
      await press('Enter')
      const command = role('combobox', 'Quick actions')
      await command.waitFor()
      assert.equal(await command.inputValue(), '')
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%'
      })
      try {
        const lines = await page.locator('.cat-stage dialog').evaluate((dialog) =>
          ['h2', '[role=option] span'].map((selector) => {
            const el = dialog.querySelector(selector)
            return Math.round(el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight))
          }),
        )
        assert.deepEqual(lines, [2, 1], 'Command should keep words intact with enlarged text')
      } finally {
        await page.evaluate(() => document.documentElement.style.removeProperty('font-size'))
      }
      await fitsPage()
      await press('ArrowDown')
      await press('Enter')
      await closed()
      await page.getByText('Current view · Grid', { exact: true }).waitFor()
      assert.ok(await trigger.evaluate((el) => document.activeElement === el))
    }
    await fitsPage()
  }
  await page.setViewportSize({ width: 1200, height: 820 })
  await button('Foundations').click()
  await role('link', 'Tokens').click()
  await role('heading', 'Tokens').waitFor()
  const toggle = role('switch', 'light weekly summary')
  const rtlShift = await toggle.evaluate(async (el) => {
    el.dir = 'rtl'
    try {
      const shift = () => getComputedStyle(el, '::before').translate
      shift()
      await Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished))
      return parseFloat(shift())
    } finally {
      el.removeAttribute('dir')
    }
  })
  assert.equal(rtlShift, -13)
  await toggle.click()
  assert.equal(await role('switch', 'dark weekly summary').isChecked(), false)
  await button('Save dark preview').click()
  const corners = role('combobox', 'Radius preset')
  await corners.selectOption('sharp')
  await page.getByText('sm · 2px', { exact: true }).waitFor()
  await corners.selectOption('round')
  await page.getByText('sm · 20px', { exact: true }).waitFor()
  await button('Use jade').click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button('Export tokens').click(),
  ])
  const { readFile } = await import('node:fs/promises')
  const tokens = JSON.parse(await readFile(await download.path(), 'utf8'))
  assert.equal(tokens.typeScale.hero.size, 64)
  assert.equal(tokens.readingScale.cjk.width, 38)
  assert.equal(tokens.readingScale.latin.leading, 1.6)
  assert.equal(tokens.motionScale.move, 200)
  assert.equal(Object.keys(tokens.colors).length, 21)
  assert.equal(tokens.cssTokens.color.active, 'var(--ui-active)')
  assert.notEqual(tokens.colors.active, tokens.colors.hover)
  const query = role('searchbox', 'Search tokens')
  await query.fill('Select')
  await role('combobox', 'Token group').selectOption('space')
  await button('Copy CSS for space.fieldInset').waitFor()
  const [filtered] = await Promise.all([
    page.waitForEvent('download'),
    button('Export tokens').click(),
  ])
  assert.deepEqual(JSON.parse(await readFile(await filtered.path(), 'utf8')), tokens)
  await button('Clear filters').click()
  assert.equal(await query.inputValue(), '')
  assert.equal(download.suggestedFilename(), 'emspace-light-jade.json')
  assert.deepEqual(tokens.colors, tokens.palettes.light)
  assert.notEqual(tokens.colors.accent, tokens.palettes.dark.accent)
  assert.notEqual(tokens.surfaces.light.panel, tokens.surfaces.dark.panel)
  assert.notEqual(tokens.surfaces.light.scrim, tokens.surfaces.dark.scrim)
  assert.deepEqual(tokens.breakpoints, {
    xs: 380,
    sm: 576,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  })
  assert.equal(tokens.cssTokens.color.accent, 'var(--ui-accent)')
  assert.equal(tokens.cssTokens.space.md, '0.75rem')
  assert.equal(tokens.resolved.radius.sm, '20px')
  assert.equal(tokens.resolved.radius.md, '24px')
  assert.deepEqual(tokens.resolved.densityPx, tokens.densityScale.default)
  assert.equal(tokens.resolved.durationMs.move, 0)
  const pigment = () =>
    button('Use jade')
      .locator('span')
      .evaluate((el) => getComputedStyle(el).backgroundColor)
  assert.equal(await pigment(), tokens.colors.accent)
  await button('Dark mode').click()
  assert.equal(await pigment(), tokens.palettes.dark.accent)
  await button('Light mode').click()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await corners.selectOption('default')
  await page.getByLabel('Type specimen').fill('设计 Type')
  const focus = await page.getByLabel('Type specimen').evaluate((el) => {
    const style = getComputedStyle(el)
    return { outline: style.outlineStyle, shadow: style.boxShadow }
  })
  assert.equal(focus.outline, 'none')
  assert.notEqual(focus.shadow, 'none')
  assert.equal(await page.locator('.fd-type').getByText('设计 Type', { exact: true }).count(), 12)
  await audit()
  const hero = page.locator('.fd-type').first()
  await hero.getByText('64 / 80 px', { exact: true }).waitFor()
  assert.equal(await hero.locator('span').evaluate((el) => getComputedStyle(el).lineHeight), '80px')
  await page.getByLabel('Type specimen').fill('Atlantic')
  await hero.getByText('64 / 68 px', { exact: true }).waitFor()
  const rendered = await page.locator('.fd-type').evaluateAll((rows) =>
    rows.map((row) => {
      const style = getComputedStyle(row.querySelector('[data-ui-text]'))
      return [
        row.querySelector('code').textContent,
        parseFloat(style.fontSize),
        parseFloat(style.lineHeight),
        Number(style.fontWeight),
        parseFloat(style.letterSpacing) || 0,
      ]
    }),
  )
  for (const [name, size, line, weight, tracking] of rendered) {
    const expected = tokens.typeScale[name]
    assert.equal(size, expected.size, name)
    assert.equal(weight, expected.weight, name)
    assert.ok(Math.abs(line - expected.lineHeight) < 0.05, name + ' line height')
    assert.ok(Math.abs(tracking - size * expected.tracking) < 0.05, name + ' tracking')
  }
  await captureClipboard()
  await button('Customize').click()
  await button('Copy theme').click()
  assert.match(await page.evaluate(() => window.copied), /data-density="default"/)
  await button('Dismiss notification').click()
  await closed()
  await button('Customize').click()
  await button('Copy color.accent').click()
  assert.equal(await page.evaluate(() => window.copied), 'var(--ui-accent)')
  for (const [format, expected] of [
    ['CSS variable', 'var(--ui-accent)'],
    ['JS reference', 'cssTokens.color.accent'],
    ['Light value', tokens.palettes.light.accent],
    ['Dark value', tokens.palettes.dark.accent],
  ]) {
    await role('combobox', 'Copy as').selectOption(format)
    assert.equal(await button('Copy color.accent').locator('code').textContent(), expected)
    await button('Copy color.accent').click()
    assert.equal(await page.evaluate(() => window.copied), expected)
  }
  await query.fill('--ui-active')
  await button('Copy CSS for color.active').click()
  assert.equal(await page.evaluate(() => window.copied), 'var(--ui-active)')
  await query.fill('Select fieldInset')
  await button('Copy JS for space.fieldInset').click()
  assert.equal(await page.evaluate(() => window.copied), 'cssTokens.space.fieldInset')
  await button('Clear filters').click()
  await button('Copy body JSX').click()
  assert.equal(
    await page.evaluate(() => window.copied),
    '<Text lang="en" variant="body">{"Atlantic"}</Text>',
  )
  await button('Copy md media query').click()
  assert.equal(await page.evaluate(() => window.copied), '@media (min-width: 768px)')
  await button('Copy radius.sm').click()
  assert.equal(await page.evaluate(() => window.copied), 'var(--ui-radius)')
  await button('Copy spacing md · 0.75rem').click()
  assert.equal(await page.evaluate(() => window.copied), '0.75rem')
  await button('Use ink').click()
  assert.notEqual(
    await button('Copy color.accent').locator('code').textContent(),
    tokens.palettes.dark.accent,
  )
  const iconQuery = role('searchbox', 'Search icons')
  await iconQuery.fill('external-link')
  await role('combobox', 'Icon size').selectOption('14')
  await role('combobox', 'Icon weight').selectOption('bold')
  await button('Copy externalLink icon').click()
  assert.equal(
    await page.evaluate(() => window.copied),
    '<Icon name="externalLink" size={14} weight="bold" />',
  )
  await iconQuery.fill('not-an-icon')
  await page.getByText('No matching icons').waitFor()
  await iconQuery.fill('')
  await role('combobox', 'Icon weight').selectOption('medium')
  await role('combobox', 'Icon size').selectOption('24')
  await button('Copy search icon').click()
  assert.equal(await page.evaluate(() => window.copied), '<Icon name="search" size={24} />')
  await button('Dismiss notification').click()
  await closed()
  await role('link', 'Try the scale').click()
  const scale = page.locator('.ty-scale > [data-ui-text]')
  await scale.waitFor()
  await role('combobox', 'Text role').selectOption('body-sm')
  await role('switch', 'Semibold').click()
  await role('switch', 'Line guides').click()
  const sampleStyle = await scale.evaluate((el) => {
    const s = getComputedStyle(el)
    return [s.fontSize, s.lineHeight, s.fontWeight, s.backgroundImage !== 'none']
  })
  assert.deepEqual(sampleStyle, ['14px', '20px', '600', true])
  await role('combobox', 'Language').selectOption('en')
  await button('Copy JSX').click()
  assert.match(
    await page.evaluate(() => window.copied),
    /<Text lang="en" variant="body-sm" strong>My ticket/,
  )
  await button('Dismiss notification').click()
  await closed()
  await audit()
  await tab('Reading').click()
  const story = page.locator('article[data-ui-prose]')
  await role('heading', '沿海慢车').waitFor()
  const leading = () => story.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight))
  assert.equal(await leading(), 28)
  await audit()
  const length = role('slider', 'Max line length')
  const initialWidth = (await story.boundingBox()).width
  await length.press('Home')
  assert.ok((await story.boundingBox()).width < initialWidth)
  await role('slider', 'Line height').press('End')
  assert.ok((await leading()) > 33)
  await role('switch', 'Text only').click()
  assert.equal(await role('tabpanel', 'Reading').locator('.ty-folio').count(), 0)
  await page.getByText('Edit paragraph', { exact: true }).click()
  const sample = role('textbox', 'Sample paragraph')
  const draft = '第 8 站 · {"Ty"} ' + 'LongWord'.repeat(12)
  await sample.fill(draft)
  assert.ok((await story.textContent()).includes(draft))
  await button('Copy JSX').click()
  const snippet = await page.evaluate(() => window.copied)
  assert.ok(snippet.includes(JSON.stringify(draft)))
  assert.match(snippet, /16ic/)
  await button('Dismiss notification').click()
  await closed()
  const language = role('combobox', 'Language')
  await language.selectOption('en')
  await role('heading', 'The coastal local').waitFor()
  assert.ok(Math.abs((await leading()) - 25.6) < 0.1)
  assert.equal(await length.inputValue(), '62')
  await language.selectOption('mixed')
  await role('heading', '去东港的 Local 03').waitFor()
  assert.equal(await story.getAttribute('lang'), 'zh-CN')
  await sample.fill('中文 12A\nLook left')
  await story.getByText('Look left', { exact: true }).waitFor()
  assert.equal(await story.locator('p').count(), 4)
  await page.waitForFunction(
    () =>
      document.querySelector('.ty-measure').textContent.trim() ===
      Math.round(document.querySelector('article[data-ui-prose]').getBoundingClientRect().width) +
        ' px',
  )
  await language.selectOption('zh-CN')
  assert.equal(await sample.inputValue(), draft)
  assert.equal(await length.inputValue(), '16')
  assert.ok((await leading()) > 33)
  await page.setViewportSize({ width: 320, height: 720 })
  await fitsPage()
  await fitsLargeType()
  await button('Reset').click()
  assert.notEqual(await sample.inputValue(), draft)
  assert.equal(await length.inputValue(), '38')
  await tab('Rich text').click()
  const rich = page.locator('.ty-rich article')
  await rich.waitFor()
  assert.equal(new URL(page.url()).searchParams.get('view'), 'rich')
  await fitsLargeType()
  await audit()
  await role('switch', 'Prose styles').click()
  assert.equal(await rich.getAttribute('data-ui-prose'), null)
  await fitsLargeType()
  await role('switch', 'Prose styles').click()
  await button('Copy HTML').click()
  const markup = await page.evaluate(() => window.copied)
  assert.ok(markup.includes('data-ui-prose') && markup.includes('<blockquote>'))
  assert.ok(!markup.includes('ty-column'))
  await button('Dismiss notification').click()
  await closed()
  await tab('Numbers').click()
  await fitsLargeType()
  await button('Amount').click()
  const firstRow = role('tabpanel', 'Numbers').locator('tbody tr').first()
  assert.match(await firstRow.textContent(), /Refund/)
  assert.match(
    await firstRow
      .locator('td')
      .last()
      .evaluate((el) => getComputedStyle(el).fontVariantNumeric),
    /tabular-nums/,
  )
  await role('switch', 'Tabular figures').click()
  assert.match(
    await firstRow
      .locator('td')
      .last()
      .evaluate((el) => getComputedStyle(el).fontVariantNumeric),
    /proportional-nums/,
  )
  await role('combobox', 'Number format').selectOption('de-DE')
  assert.match(await firstRow.textContent(), /11,50/)
  await role('combobox', 'Row density').selectOption('comfortable')
  assert.ok((await firstRow.boundingBox()).height >= 56)
  await fitsPage()
  await audit()
  await tab('Alignment').click()
  const pairs = await page.locator('.ty-row input').evaluateAll((fields) =>
    fields.map((field) => {
      const style = getComputedStyle(field)
      return [style.fontSize, style.lineHeight]
    }),
  )
  assert.deepEqual(pairs, [
    ['13px', '18px'],
    ['14px', '20px'],
    ['15px', '22px'],
  ])
  await fitsLargeType()
  const guide = () =>
    page
      .locator('.ty-row')
      .first()
      .evaluate((el) => getComputedStyle(el, '::after').borderTopStyle)
  assert.equal(await guide(), 'dashed')
  await role('switch', 'Center guides').click()
  assert.equal(await guide(), 'none')
  await role('textbox', 'default title').fill('沿海慢车')
  assert.equal(await role('textbox', 'compact title').inputValue(), '沿海慢车')
  const star = page.locator('.ty-row svg').first()
  const stroke = () => star.evaluate((el) => parseFloat(getComputedStyle(el).strokeWidth))
  const medium = await stroke()
  await role('combobox', 'Icon weight').selectOption('bold')
  assert.ok((await stroke()) > medium)
  const fieldWidth = async () => (await role('textbox', 'compact title').boundingBox()).width
  const beforeSave = await fieldWidth()
  await button('Save').first().click()
  assert.equal(await button('Saved').count(), 3)
  assert.equal(await fieldWidth(), beforeSave)
  await fitsPage()
  await audit()
  await page.setViewportSize({ width: 1200, height: 820 })
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }),
  )
  await button('Foundations').click()
  await role('link', 'Tokens').click()
  await button('Copy color.line').click()
  const manual = page.getByLabel('Text to copy')
  assert.equal(await manual.inputValue(), 'var(--ui-line)')
  await press('Escape')
  await closed()
  await page.evaluate(() => Reflect.deleteProperty(navigator, 'clipboard'))
  await button('Foundations').click()
  await role('link', 'Motion').click()
  await button('Run motion').waitFor()
  await checkMotion(page)
  await audit()
  await role('switch', 'Slow motion').click()
  await button('Run motion').click()
  const tracks = page.locator('[data-end]')
  assert.equal(await tracks.count(), 10)
  assert.equal(await tracks.last().evaluate((el) => getComputedStyle(el).transitionDuration), '1s')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('[data-end]')).transitionDuration === '0s',
  )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await role('link', 'Craft').click()
  await checkCraft(page)
  await audit()
  await page.setViewportSize({ width: 320, height: 720 })
  await fitsPage()
  await fitsLargeType()
  await page.setViewportSize({ width: 1200, height: 820 })
  await checkAgents(page)
  await fitsPage()
  await fitsLargeType()
  await page.setViewportSize({ width: 1200, height: 820 })
  await audit()
  await button('Examples').click()
  await role('link', 'Patterns').click()
  const noteSearch = role('searchbox', 'Search notes')
  await noteSearch.fill('nonexistent')
  await page.getByText('No notes found', { exact: true }).waitFor()
  await button('Clear filters').click()
  const note = role('textbox', 'Note text')
  await note.fill('A quiet page')
  await button('Filter notes').click()
  await button('Research').click()
  await closed()
  assert.match(await note.inputValue(), /footnote/)
  await note.press('Control+/')
  await role('combobox', 'Note commands').fill('Reading rhythm')
  await press('Enter')
  await closed()
  assert.equal(await note.inputValue(), 'A quiet page')
  await note.selectText()
  await button('Bold').click()
  assert.equal(await note.inputValue(), '**A quiet page**')
  await button('Preview').click()
  assert.equal(await role('region', 'Note preview').locator('strong').textContent(), 'A quiet page')
  await button('Edit').click()
  await button('Save note').click()
  await page.getByText('Saved in preview').waitFor()
  await note.fill('changed')
  await button('Revert').click()
  assert.equal(await note.inputValue(), '**A quiet page**')
  await page.setViewportSize({ width: 320, height: 720 })
  await button('New note').click()
  const noteTitle = role('textbox', 'Note title')
  await noteTitle.fill(' Reading RHYTHM ')
  assert.ok(await button('Create note').isDisabled())
  await noteTitle.fill('夏日 · Notes')
  await role('combobox', 'Topic').selectOption('Writing')
  await button('Create note').click()
  await closed()
  await page.locator('textarea[aria-label="Note text"]:focus').waitFor()
  await note.fill('Local draft 9')
  await noteSearch.fill('Reading rhythm')
  assert.equal(await note.inputValue(), '**A quiet page**')
  await noteSearch.fill('夏日')
  assert.equal(await note.inputValue(), 'Local draft 9')
  await page.getByText('View note source', { exact: true }).click()
  await button('Copy code').waitFor()
  const file = role('combobox', 'Source file')
  for (const label of ['NoteWorkspace.tsx', 'QueryTools.tsx', 'NoteEditor.tsx']) {
    await file.selectOption({ label })
    const source = await page.getByLabel('Note source').textContent()
    assert.match(source, /from 'emspace'/)
    assert.doesNotMatch(source, /Local draft 9/)
    assert.doesNotMatch(source, /from '(?:#ui|\.\.\/ui)/)
  }
  await fitsLargeType()
  await fitsPage()
  await audit()
  await page.setViewportSize({ width: 1200, height: 820 })
  await button('Continue with email').click()
  const email = page.getByLabel('Email address')
  assert.equal(await email.getAttribute('aria-invalid'), 'true')
  await audit()
  await email.fill('someone@example.com')
  await button('Continue with email').click()
  await page.getByText(/Email format accepted/).waitFor()
  await role('switch', 'Email digest').click()
  assert.ok(await page.getByLabel('Delivery').isDisabled())
  await button('Delete project').click()
  await button('Delete').click()
  await button('Restore project').click()
  await closed()
  await role('link', 'Components').click()
  await role('link', 'Playground').click()
  await checkCorners(role('group', 'Button size'), '[aria-hidden]')
  await page.setViewportSize({ width: 320, height: 720 })
  assert.ok(
    await page
      .getByRole('tablist')
      .evaluateAll((lists) => lists.every((el) => el.scrollWidth <= el.clientWidth)),
  )
  await page.setViewportSize({ width: 1200, height: 820 })
  await tab('Basics').waitFor()
  await page.locator('main img[src="/brand/emspace.svg"]').evaluate((img) => img.decode())
  for (const name of ['Basics', 'Forms', 'Feedback', 'Data', 'Interactions']) {
    await tab(name).click()
    await audit()
    if (name === 'Forms') {
      const audience = page.getByRole('combobox', { name: 'Audience' })
      await audience.selectOption('Everyone')
      const status = page.locator('[role=tabpanel] span').filter({ hasText: /^Everyone$/ })
      const start = await status.evaluate((badge) => {
        const text = document.createRange()
        text.selectNodeContents(badge)
        return text.getBoundingClientRect().left
      })
      const offset = start - (await audience.boundingBox()).x
      assert.ok(Math.abs(offset) < 0.1, 'Audience badge text is offset by ' + offset)
      await audience.selectOption('Team')
      const handle = page.getByLabel('Handle')
      assert.equal(await handle.getAttribute('aria-invalid'), 'true')
      await handle.fill('studio-north')
      assert.equal(await handle.getAttribute('aria-invalid'), 'false')
      assert.ok(await handle.evaluate((el) => document.activeElement === el))
    }
  }
  await button('Actions').press('ArrowDown')
  await checkCorners(role('menu', 'Actions'), '[role=menuitem]', 6)
  await audit()
  await role('menuitem', 'Use preset').press('ArrowRight')
  await visiblePanel(role('menu', 'Use preset'))
  await press('ArrowLeft')
  await role('menu', 'Use preset').waitFor({ state: 'hidden' })
  await press('r')
  await role('dialog', 'Rename project').waitFor()
  await button('Cancel').click()
  await closed()
  await tab('Feedback').click()
  await button('Show notification').click()
  await button('Dismiss notification').click()
  await closed()
  const slider = page.getByRole('slider')
  await checkProgressDirection(page)
  await slider.press('End')
  assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'), '100')
  await role('switch', 'Loading').click()
  await role('img', 'Maya Chen').waitFor()
  await tab('Data').click()
  await checkDrawerDirection(page)
  await button('Details').click()
  await button('Done').click()
  await closed()
  await button('Commands').click()
  await role('combobox', 'Commands').waitFor()
  await audit()
  await press('Enter')
  await role('dialog', 'Assignment').waitFor()
  await press('Escape')
  await closed()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 640 })
  await button('Navigation').click()
  await role('link', 'Product examples').click()
  await tab('Journal').waitFor()
  await fitsPage()
  await button('Compare themes').click()
  await role('textbox', 'audio sample').fill('Lake 03')
  assert.equal(await role('textbox', 'store sample').inputValue(), 'Lake 03')
  assert.equal(await page.locator('.theme-sample').count(), 5)
  await fitsPage()
  await audit()
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }),
  )
  await button('Copy audio theme').click()
  assert.match(await manual.inputValue(), /data-material="tactile"/)
  await press('Escape')
  await closed()
  await page.evaluate(() => Reflect.deleteProperty(navigator, 'clipboard'))
  await button('Compare themes').click()
  const pageTextSize = () =>
    page
      .locator('.offprint-page p')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  const normalSize = await pageTextSize()
  await button('Large text').click()
  assert.ok((await pageTextSize()) > normalSize)
  await button('Large text').click()
  await button('Next page').click()
  await button('First page').waitFor()
  await button('Add note').click()
  await page.getByPlaceholder('What caught your eye?').fill('A test note')
  await button('Save note').click()
  await closed()
  await button('Edit note').waitFor()
  await page.getByText('A test note', { exact: true }).waitFor()
  await button('First page').click()
  await button('Add note').waitFor()
  await button('Next page').click()
  await button('Edit note').waitFor()
  await button('View source').click()
  const sourceDialog = role('dialog', 'Journal source')
  await sourceDialog.getByRole('button', { name: 'Download ZIP' }).waitFor()
  assert.doesNotMatch(await sourceDialog.locator('code').last().textContent(), /A test note/)
  await file.selectOption({ label: 'Example.tsx' })
  assert.match(await page.getByLabel('Example source').textContent(), /emspace\/styles.css/)
  await audit()
  await press('Escape')
  await closed()
  for (const name of ['Journal', 'Audio', 'Metrics', 'Store']) {
    await tab(name).click()
    await fitsPage()
    await fitsLargeType()
    await audit()
  }
  assert.equal(new URL(page.url()).searchParams.get('example'), 'store')
  await button('Peach & Ginger').click()
  await page.goBack()
  await role('combobox', 'Reporting period').waitFor()
  await page.goForward()
  await button('Peach & Ginger').waitFor()
  assert.equal(await button('Peach & Ginger').getAttribute('aria-pressed'), 'true')
  await page.getByRole('button', { name: /^Add to bag/ }).click()
  await role('dialog', 'Your bag (1)').waitFor()
  await button('Add one Peach & Ginger').click()
  await role('dialog', 'Your bag (2)').waitFor()
  await button('Remove one Peach & Ginger').click()
  await button('Remove one Peach & Ginger').click()
  await page.getByText('Your bag is empty.').waitFor()
  await button('Undo').click()
  await role('dialog', 'Your bag (1)').waitFor()
  assert.ok(await button('Remove one Peach & Ginger').evaluate((el) => el.matches(':focus')))
  await button('Continue shopping').click()
  await closed()
  await tab('Metrics').click()
  const chart = role('slider', 'Daily sessions')
  await chart.press('Home')
  assert.match(await chart.getAttribute('aria-valuetext'), /Sep 1 .* versus Aug 2 /)
  await role('switch', 'Compare previous period').click()
  assert.doesNotMatch(await chart.getAttribute('aria-valuetext'), /versus/)
  await role('switch', 'Compare previous period').click()
  await role('combobox', 'Reporting period').selectOption('7')
  await role('group', 'Metric').getByRole('button', { name: 'Signups' }).click()
  assert.equal(await role('slider', 'Daily signups').getAttribute('max'), '6')
  assert.equal(
    await page
      .locator('.metrics tbody tr:first-child td:nth-child(3) [data-emphasis="true"]')
      .count(),
    1,
  )
  await press('Control+k')
  await searchLibrary.fill('Rotor')
  await press('Enter')
  await closed()
  await button('Loop').waitFor()
  assert.equal(new URL(page.url()).searchParams.get('example'), 'audio')
  await button('Loop').click()
  assert.equal(await button('Loop').getAttribute('aria-pressed'), 'true')
  // One second of silent mono PCM, so this runs offline without touching user files.
  const silence = Buffer.alloc(16044)
  silence.write('RIFF')
  silence.writeUInt32LE(silence.length - 8, 4)
  silence.write('WAVEfmt ', 8)
  silence.writeUInt32LE(16, 16)
  silence.writeUInt16LE(1, 20)
  silence.writeUInt16LE(1, 22)
  silence.writeUInt32LE(8000, 24)
  silence.writeUInt32LE(16000, 28)
  silence.writeUInt16LE(2, 32)
  silence.writeUInt16LE(16, 34)
  silence.write('data', 36)
  silence.writeUInt32LE(16000, 40)
  await page
    .locator('.deck input[type=file]')
    .setInputFiles({ name: 'silence.wav', mimeType: 'audio/wav', buffer: silence })
  await button('Play').waitFor()
  if (browser.browserType().name() === 'chromium') {
    const drop = (name, type, bytes) =>
      page.locator('.audio-scene').evaluate(
        (node, [name, type, bytes]) => {
          const transfer = new DataTransfer()
          transfer.items.add(new File([new Uint8Array(bytes)], name, { type }))
          node.dispatchEvent(
            new DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true }),
          )
        },
        [name, type, bytes],
      )
    await drop('info.txt', 'text/plain', [1])
    await page.getByText('Choose an audio file.').waitFor()
    await page.getByText('silence.wav').waitFor()
    await drop('test-drop.wav', 'audio/wav', Array.from(silence))
    await page.getByText('test-drop.wav').waitFor()
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  // The button can update before the media clock advances or the rotor style settles.
  const waitForRotor = (state) =>
    page.waitForFunction((expected) => {
      const audio = document.querySelector('.deck audio')
      if (audio.error) throw new Error('Audio playback failed: ' + audio.error.message)
      const rotor = getComputedStyle(document.querySelector('.deck-rotor'))
      const playing = !audio.paused && audio.currentTime > 0
      return (
        (expected === 'running' ? playing : audio.paused) &&
        rotor.animationName !== 'none' &&
        rotor.animationPlayState === expected
      )
    }, state)
  await button('Play').click()
  await button('Pause').waitFor()
  await waitForRotor('running')
  await button('Pause').click()
  await button('Play').waitFor()
  await waitForRotor('paused')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('.deck-rotor')).animationName === 'none',
  )
  await role('link', 'Projects').click()
  await button('New project').waitFor()
  await fitsLargeType()
  await checkCorners(role('group', 'Project status'), 'button')
  await audit()
  await button('Dark mode').click()
  await audit()
  await fitsPage()
  await button('Project').click()
  assert.equal(await page.getByRole('columnheader').first().getAttribute('aria-sort'), 'ascending')
  await button('New project').click()
  await page.getByLabel('Project name').fill('New launch')
  const owner = role('combobox', 'Owner')
  await owner.click()
  const list = page.getByRole('listbox')
  await visiblePanel(list)
  await checkCorners(list, '[role=option]', 6)
  await audit()
  const bounds = await list.boundingBox()
  const input = await owner.boundingBox()
  assert.ok(
    Math.abs(bounds.width - input.width) < 2 && Math.abs(bounds.x - input.x) < 2,
    JSON.stringify({ bounds, input }),
  )
  await owner.fill('Missing')
  await page.getByText('No results').waitFor()
  await owner.press('Escape')
  assert.equal(await owner.inputValue(), 'Maya Chen')
  await owner.fill('Alex')
  await owner.press('Enter')
  assert.equal(await owner.inputValue(), 'Alex Rivera')
  const picker = page.getByRole('button', { name: /^Due date,/ })
  await picker.click()
  const calendar = page.getByRole('dialog', { name: /^Due date,/ })
  await visiblePanel(calendar)
  assert.deepEqual(
    await calendar.evaluate((el) => {
      const style = getComputedStyle(el)
      return [style.borderTopLeftRadius, style.paddingInlineStart]
    }),
    ['12px', '12px'],
  )
  await audit()
  const day = () => page.evaluate(() => document.activeElement.dataset.date)
  const before = await day()
  assert.ok(before)
  await press('PageDown')
  await page.waitForFunction(
    (old) => document.activeElement.dataset.date && document.activeElement.dataset.date !== old,
    before,
  )
  await press('Enter')
  await slider.press('End')
  await button('Create').click()
  await button('New launch').waitFor()
  await page.reload()
  await button('New launch').waitFor()
  await press('Control+k')
  await page.getByRole('combobox').fill('launch')
  await press('Enter')
  await button('Save').waitFor()
  assert.equal(await owner.inputValue(), 'Alex Rivera')
  await page.getByLabel('Project name').fill('Updated launch')
  await button('Save').click()
  await button('Complete').click()
  await button('Updated launch').click()
  await button('Delete').click()
  await button('Delete project').click()
  await button('Dismiss notification').click()
  await closed()
  assert.equal(await button('Updated launch').count(), 0)
  const search = page.getByRole('searchbox')
  await search.fill('nothing matches')
  await page.getByText('No projects found').waitFor()
  assert.deepEqual(errors, [])
}
