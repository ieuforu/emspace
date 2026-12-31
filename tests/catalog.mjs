import assert from 'node:assert/strict'

// Run inside the narrow catalog, before the SDK-specific interactions.
export async function checkCatalog(page, name, visiblePanel) {
  const stage = page.locator('.cat-stage')
  const settings = page.locator('.cat-settings')
  const role = (type, label) => stage.getByRole(type, { name: label, exact: true })
  const button = (label) => role('button', label)
  const toggle = (label) => settings.getByRole('switch', { name: label, exact: true }).click()
  const focused = async (locator) =>
    assert.ok(await locator.evaluate((el) => el.matches(':focus')), name)
  const closed = () =>
    stage.locator('dialog, [popover]:popover-open').first().waitFor({ state: 'hidden' })
  const key = (k) => page.keyboard.press(k)
  const issues = await stage.evaluate(async (el) => {
    // Check settled colors, including the tab panel's initial fade.
    await Promise.allSettled(
      el
        .getAnimations({ subtree: true })
        .filter((animation) => animation.effect.getTiming().iterations !== Infinity)
        .map((animation) => animation.finished),
    )
    const result = await window.axe.run(el)
    return result.violations.map((rule) => [rule.id, rule.nodes.map((n) => n.target)])
  })
  assert.deepEqual(issues, [], name + ' accessibility')
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  try {
    const size = await stage.evaluate((el) => [
      document.body.scrollWidth - document.body.clientWidth,
      el.scrollWidth - el.clientWidth,
    ])
    assert.deepEqual(size, [0, 0], name + ' at 200%')
    if (name === 'Skeleton') {
      const thumb = await stage.locator('.cat-thumb span').boundingBox()
      const line = await stage.locator('.cat-stack span').first().boundingBox()
      assert.ok(thumb.x + thumb.width < line.x)
    }
    if (name === 'Resizable') {
      await stage.locator('[data-slot="resizable"][data-orientation="vertical"]').waitFor()
      for (const pane of await stage.locator('.cat-pane').all())
        assert.ok(await pane.evaluate((el) => el.scrollWidth <= el.clientWidth))
    }
    if (name === 'Table') await stage.locator('[role=region][tabindex="0"]').waitFor()
  } finally {
    await page.evaluate(() => document.documentElement.style.removeProperty('font-size'))
  }
  if (name === 'Resizable')
    await stage.locator('[data-slot="resizable"][data-orientation="horizontal"]').waitFor()
  if (name === 'Button' || name === 'IconButton') {
    const action = stage.getByRole('button')
    // Compare layout independently of the press and release transforms.
    const size = () => action.evaluate((el) => [el.offsetWidth, el.offsetHeight])
    const before = await size()
    await action.press('Space')
    assert.equal(await action.getAttribute('aria-pressed'), 'true')
    assert.deepEqual(await size(), before, name + ' changed size on toggle')
    await toggle('Loading')
    assert.equal(await action.getAttribute('aria-busy'), 'true')
    assert.deepEqual(await size(), before)
    await action.press('Enter')
    assert.equal(await action.getAttribute('aria-pressed'), 'true')
    await toggle('Loading')
    assert.equal(await action.getAttribute('aria-busy'), null)
    await toggle('Disabled')
    assert.ok(await action.isDisabled())
  }
  if (name === 'ButtonLink') {
    const link = role('link', 'View badges')
    const before = await link.boundingBox()
    await toggle('External')
    assert.equal(await link.getAttribute('target'), '_blank')
    assert.equal(await link.getAttribute('rel'), 'noopener noreferrer')
    await toggle('Disabled')
    assert.equal(await link.getAttribute('aria-disabled'), 'true')
    assert.equal(await link.getAttribute('href'), null)
    assert.deepEqual(await link.boundingBox(), before)
    await link.evaluate((el) => el.click())
    await toggle('Disabled')
    await toggle('External')
    await settings.getByRole('combobox', { name: 'Size' }).selectOption('lg')
    assert.equal((await link.locator('svg').boundingBox()).width, 18)
    await toggle('Block')
    assert.ok((await link.boundingBox()).width > before.width)
    await link.press('Enter')
    await page.getByRole('heading', { name: 'Badge', exact: true }).first().waitFor()
    await page.goBack()
    await link.waitFor()
  }
  if (name === 'Input') {
    const type = settings.getByRole('combobox', { name: 'Type' })
    const ring = () => type.evaluate((el) => getComputedStyle(el).outlineStyle)
    await type.click()
    await key('Escape')
    await focused(type)
    assert.equal(await ring(), 'none')
    await key('Tab')
    await key('Shift+Tab')
    await focused(type)
    assert.equal(await ring(), 'solid')
    await type.click()
    assert.equal(await ring(), 'none')
    await key('Escape')
    await settings
      .locator('label')
      .first()
      .click({ position: { x: 5, y: 10 } })
    await key('Escape')
    await focused(type)
    assert.equal(await ring(), 'none')
  }
  if (['Input', 'Field', 'Label', 'Textarea'].includes(name)) {
    const field = stage.getByRole('textbox')
    await stage.locator('label').click()
    await focused(field)
    const text = name === 'Textarea' ? '设计\nNotes' : 'draft'
    await field.fill(text)
    if (name === 'Input') {
      await button('Clear').click()
      await focused(field)
      assert.equal(await field.inputValue(), '')
      await field.fill(text)
    }
    if (name === 'Field' || name === 'Input') {
      await toggle(name === 'Field' ? 'Error' : 'Invalid')
      assert.equal(await field.getAttribute('aria-invalid'), 'true')
      assert.ok(
        await field.evaluate(
          (el) => document.getElementById(el.getAttribute('aria-describedby'))?.textContent,
        ),
      )
      await toggle('Disabled')
      assert.ok(await field.isDisabled())
      assert.equal(await field.getAttribute('aria-invalid'), 'false')
    }
    assert.equal(await field.inputValue(), text)
  }
  if (name === 'Textarea') {
    const area = stage.getByRole('textbox')
    const height = async () => (await area.boundingBox()).height
    const original = await height()
    await area.fill('Notes\n'.repeat(7))
    const full = await height()
    assert.ok(full > original)
    await area.fill('Notes\n'.repeat(20))
    assert.equal(await height(), full)
    await area.fill('')
    assert.equal(await height(), original)
  }
  if (name === 'TextLink' || name === 'EmptyMessage') {
    const target = name === 'TextLink' ? 'ButtonLink' : 'Table'
    const link = stage.getByRole('link')
    await link.press('Enter')
    await page.getByRole('heading', { name: target, exact: true }).first().waitFor()
    await page.goBack()
    await link.waitFor()
  }
  if (name === 'SegmentedControl') {
    const week = role('radio', 'Week')
    const month = role('radio', 'Month')
    await week.press('ArrowRight')
    await focused(month)
    assert.equal(await month.getAttribute('aria-checked'), 'true')
    assert.equal(await stage.locator('input[name=scale]').inputValue(), 'month')
    await toggle('Disabled')
    assert.ok(await month.isDisabled())
  }
  if (name === 'TagInput') {
    const tags = role('textbox', 'Keywords')
    const values = () =>
      stage.locator('input[name=keywords]').evaluateAll((nodes) => nodes.map((el) => el.value))
    await tags.fill('设计')
    await tags.press('Enter')
    await tags.fill('Research')
    await tags.press('Enter')
    assert.deepEqual(await values(), ['Design', 'Research', '设计'])
    await tags.press('Backspace')
    await focused(button('Remove 设计'))
    await key('Delete')
    await focused(tags)
    assert.deepEqual(await values(), ['Design', 'Research'])
  }
  if (name === 'DateRangePicker') {
    const trigger = stage.getByRole('button', { name: /^Report period,/ })
    const period = () =>
      stage.locator('input[name=period]').evaluateAll((nodes) => nodes.map((el) => el.value))
    const dialog = stage.getByRole('dialog')
    const day = (date) => dialog.locator('[data-date="' + date + '"]')
    await trigger.click()
    await visiblePanel(dialog)
    await day('2024-02-29').click()
    assert.deepEqual(await period(), ['2024-02-26', '2024-03-03'])
    await key('Escape')
    await closed()
    await focused(trigger)
    await trigger.press('Enter')
    await day('2024-02-29').click()
    await day('2024-02-23').click()
    await closed()
    assert.deepEqual(await period(), ['2024-02-23', '2024-02-29'])
    await trigger.click()
    await button('February').click()
    await closed()
    assert.deepEqual(await period(), ['2024-02-01', '2024-02-29'])
    await trigger.click()
    await button('Clear').click()
    await closed()
    assert.deepEqual(await period(), ['', ''])
  }
  if (name === 'Checkbox' || name === 'Switch') {
    const target = stage.locator('input')
    const original = await target.isChecked()
    await target.press('Space')
    assert.equal(await target.isChecked(), !original)
    await stage.locator('label').click({ position: { x: 45, y: 14 } })
    assert.equal(await target.isChecked(), original)
  }
  if (name === 'Checkbox') {
    const target = stage.locator('input')
    const state = settings.getByRole('combobox', { name: 'State' })
    await state.selectOption('mixed')
    await stage.locator('input:indeterminate').waitFor()
    await target.press('Space')
    assert.equal(await state.inputValue(), 'checked')
    assert.deepEqual(await target.evaluate((el) => [el.indeterminate, el.checked]), [false, true])
    await toggle('Disabled')
    assert.ok(await target.isDisabled())
  }
  if (name === 'CodeBlock') {
    const block = stage.locator('pre')
    await block.locator('[data-token=keyword]').first().waitFor()
    const source = await block.textContent()
    assert.ok(source.includes('Math.floor'))
    assert.ok(await block.evaluate((el) => el.scrollWidth > el.clientWidth))
    await toggle('Wrap')
    assert.ok(await block.evaluate((el) => el.scrollWidth <= el.clientWidth))
    assert.equal(await block.textContent(), source)
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text) => {
            window.copied = text
          },
        },
      })
    })
    await button('Copy code').press('Enter')
    await stage.getByText('Copied', { exact: true }).waitFor()
    assert.equal(await page.evaluate(() => window.copied), source)
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => {
        throw new Error('Denied')
      }
    })
    await button('Copy code').press('Enter')
    await stage.getByText('Selected', { exact: true }).waitFor()
    assert.equal(await page.evaluate(() => getSelection().toString()), source)
    await page.evaluate(() => Reflect.deleteProperty(navigator, 'clipboard'))
    await settings.getByRole('combobox', { name: 'Language' }).selectOption('python')
    await block.getByText('def', { exact: true }).waitFor()
    await toggle('Copyable')
    assert.equal(await button('Copy code').count(), 0)
  }
  if (name === 'Radio') {
    await role('radio', 'Daily').press('ArrowDown')
    assert.ok(await role('radio', 'Weekly').isChecked())
  }
  if (name === 'Select') {
    const select = role('combobox', 'Access level')
    const ring = () =>
      select.evaluate(async (el) => {
        await Promise.allSettled(el.getAnimations().map((animation) => animation.finished))
        return getComputedStyle(el).boxShadow.includes('0px 0px 0px 3px')
      })
    await select.click()
    await key('Escape')
    await focused(select)
    assert.equal(await ring(), false)
    await key('Tab')
    await key('Shift+Tab')
    await focused(select)
    assert.equal(await ring(), true)
    await stage.locator('label').click()
    await key('Escape')
    await focused(select)
    assert.equal(await ring(), false)
    await key('ArrowDown')
    assert.equal(await ring(), true)
    await key('Escape')
    await select.selectOption('editor')
    assert.equal(await settings.locator('select').inputValue(), 'editor')
  }
  if (name === 'Slider') {
    const range = role('slider', 'Volume')
    const custom = await range.evaluate((el) => getComputedStyle(el).appearance === 'none')
    assert.equal(
      custom,
      !(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)),
    )
    await toggle('Marks')
    assert.deepEqual(
      await range.evaluate((el) => Array.from(el.list.options, (option) => option.value)),
      ['0', '25', '50', '75', '100'],
    )
    await range.scrollIntoViewIfNeeded()
    const box = await range.boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    // Fractional layout pixels can round to an adjacent step on a narrow rail.
    const midpoint = await range.inputValue()
    assert.ok(Math.abs(Number(midpoint) - 50) <= 1)
    assert.equal(await range.getAttribute('aria-valuetext'), midpoint + '%')
    await toggle('Marks')
    assert.equal(await range.inputValue(), midpoint)
    await range.press('End')
    assert.equal(await range.getAttribute('aria-valuetext'), '100%')
    await key('Home')
    assert.equal(await range.inputValue(), '0')
  }
  if (name === 'Combobox') {
    const input = role('combobox', 'Assignee')
    const panel = stage.getByRole('listbox')
    const active = () => input.getAttribute('aria-activedescendant')
    const optionId = (filter) => panel.getByRole('option', filter).getAttribute('id')
    await input.fill('design')
    await visiblePanel(panel)
    assert.equal(await panel.getByRole('option').count(), 2)
    await key('ArrowDown')
    await key('Enter')
    await closed()
    assert.equal(await input.inputValue(), 'Riku Tanaka')
    await input.click()
    await visiblePanel(panel)
    const unavailable = panel.getByRole('option', { name: /Ada Grant/ })
    assert.equal(await unavailable.getAttribute('aria-disabled'), 'true')
    // A normal locator click waits for the disabled option to become enabled.
    await unavailable.click({ force: true })
    await focused(input)
    assert.equal(await input.getAttribute('aria-expanded'), 'true')
    assert.equal(await active(), await optionId({ selected: true }))
    await key('ArrowDown')
    assert.equal(await active(), await optionId({ name: /Mei Chen/ }))
    await input.fill('Ada')
    await panel.getByRole('option', { name: /Riku Tanaka/ }).waitFor({ state: 'detached' })
    assert.equal(await panel.getByRole('option').count(), 1)
    assert.equal(await active(), null)
    await key('Enter')
    assert.equal(await input.getAttribute('aria-expanded'), 'true')
    assert.equal(await input.inputValue(), 'Ada')
    await key('Escape')
    await closed()
    assert.equal(await input.inputValue(), 'Riku Tanaka')
    await input.fill('Riku')
    await visiblePanel(panel)
    const height = (await panel.boundingBox()).height
    await input.fill('xyz')
    await panel.getByRole('option', { name: 'No results' }).waitFor()
    assert.equal((await panel.boundingBox()).height, height)
    await key('Escape')
    await closed()
    await settings.getByRole('combobox', { name: 'Empty' }).selectOption('No teammates found')
    await input.fill('xyz')
    await stage.getByRole('option', { name: 'No teammates found' }).waitFor()
    assert.equal(
      await stage.locator('[aria-live=polite]').filter({ hasText: 'No teammates found' }).count(),
      1,
    )
    await key('Escape')
    await closed()
    await focused(input)
    assert.equal(await input.inputValue(), 'Riku Tanaka')
  }
  if (name === 'Avatar') {
    await settings.getByRole('combobox', { name: 'Name' }).selectOption('王 明')
    await stage.getByText('王明', { exact: true }).waitFor()
    const content = settings.getByRole('combobox', { name: 'Content' })
    await content.selectOption('image')
    await page.waitForFunction(() => {
      const img = document.querySelector('.cat-stage img')
      return img?.naturalWidth && getComputedStyle(img).opacity === '1'
    })
    await content.selectOption('icon')
    const star = stage.locator('[data-icon=star]')
    await star.waitFor()
    assert.ok(Math.abs((await star.boundingBox()).width - 28) < 1)
    await content.selectOption('count')
    await stage.getByText('+1k', { exact: true }).waitFor()
  }
  if (name === 'Badge') {
    await settings.getByRole('combobox', { name: 'Tone' }).selectOption('danger')
    const badge = stage.getByText('Rejected')
    const start = () => badge.evaluate((el) => getComputedStyle(el).marginInlineStart)
    assert.equal(await start(), '0px')
    await settings.getByRole('combobox', { name: 'Align' }).selectOption('text')
    assert.equal(await start(), '-5px')
    assert.equal(await badge.getAttribute('align'), null)
    await toggle('Pill')
    await settings.getByRole('combobox', { name: 'Marker' }).selectOption('icon')
    for (const [size, height, icon, inset] of [
      ['sm', 20, 12, 6.5],
      ['md', 22, 16, 8],
      ['lg', 24, 16, 10.5],
    ]) {
      await settings.getByRole('combobox', { name: 'Size' }).selectOption(size)
      assert.equal((await badge.boundingBox()).height, height)
      assert.equal((await badge.locator('svg').boundingBox()).width, icon)
      assert.equal(await start(), '-' + inset + 'px')
    }
  }
  if (name === 'Alert') {
    await settings.getByRole('combobox', { name: 'Tone' }).selectOption('danger')
    await settings.getByRole('combobox', { name: 'Role' }).selectOption('alert')
    const alert = stage.getByRole('alert')
    await alert.getByText('Upload failed').waitFor()
    await settings.getByRole('combobox', { name: 'Variant' }).selectOption('outline')
    await alert.locator('[data-icon=warning]').waitFor()
    await toggle('Indicator')
    await alert.locator('svg').waitFor({ state: 'detached' })
    await settings.getByRole('combobox', { name: 'Actions placement' }).selectOption('bottom')
    const title = await alert.locator('strong').boundingBox()
    const dismiss = await button('Dismiss').boundingBox()
    assert.ok(dismiss.y > title.y + title.height && Math.abs(title.x - dismiss.x) < 1)
    await button('Dismiss').press('Enter')
    await button('Show notice').press('Space')
    await alert.waitFor()
  }
  if (name === 'Separator') {
    await toggle('Vertical')
    assert.equal(await stage.getByRole('separator').getAttribute('aria-orientation'), 'horizontal')
    await toggle('Decorative')
    assert.equal(await stage.getByRole('separator').count(), 0)
  }
  if (name === 'Text') {
    await settings.getByRole('combobox', { name: 'Numeric' }).selectOption('tabular')
    assert.match(
      await stage
        .getByText('Ticket 018', { exact: false })
        .evaluate((el) => getComputedStyle(el).fontVariantNumeric),
      /tabular-nums/,
    )
  }
  if (name === 'Card') {
    const card = stage.locator('.cat-narrow > div')
    const padding = () => card.evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft))
    assert.ok((await padding()) > 0)
    await toggle('Pad')
    assert.equal(await padding(), 0)
  }
  if (name === 'Icon') {
    await button('folder').press('Space')
    await role('img', 'folder').waitFor()
  }
  if (name === 'Table') {
    await stage.locator('[role=region]:not([tabindex])').waitFor()
    await button('Size').press('Enter')
    assert.equal(await stage.getByRole('cell').first().textContent(), 'Logo.svg')
    await toggle('Empty')
    await stage.getByText('No files yet.').waitFor()
    await toggle('Empty')
    assert.equal(await stage.getByRole('cell').first().textContent(), 'Logo.svg')
  }
  if (name === 'Progress') {
    await settings.getByRole('slider').press('End')
    assert.equal(
      await stage.getByRole('progressbar').getAttribute('aria-valuetext'),
      '24 of 24 files',
    )
  }
  if (name === 'Skeleton') {
    await toggle('Loading')
    await stage.getByText('Mei Chen').waitFor()
    assert.equal(await stage.locator('[aria-busy]').getAttribute('aria-busy'), 'false')
  }
  if (name === 'Spinner') {
    await toggle('Caption')
    await role('status', 'Syncing files').waitFor()
  }
  if (name === 'Toast') {
    await button('Show toast').press('Enter')
    assert.equal(await stage.getByRole('status').textContent(), 'Changes saved')
    await button('Dismiss notification').press('Space')
    await closed()
    assert.equal(await stage.getByRole('status').textContent(), '')
  }
  if (name === 'Dialog' || name === 'Drawer' || name === 'Popover') {
    const trigger = button(
      { Dialog: 'Archive draft', Drawer: 'Edit profile', Popover: 'Storage details' }[name],
    )
    await trigger.press('Enter')
    const panel = stage.getByRole('dialog')
    await visiblePanel(panel)
    if (name === 'Popover') {
      const gutter = await panel.evaluate((el) => {
        const box = el.getBoundingClientRect()
        return Math.min(box.left, document.documentElement.clientWidth - box.right)
      })
      assert.ok(gutter >= 7.5, 'Popover should leave room for its shadow')
    }
    if (name === 'Dialog') await focused(button('Cancel'))
    if (name === 'Drawer') {
      const input = role('textbox', 'Display name')
      await focused(input)
      await input.fill('   ')
      assert.ok(await button('Save').isDisabled())
    }
    await key('Escape')
    await closed()
    await focused(trigger)
    if (name === 'Popover') {
      await trigger.press('Enter')
      await panel.waitFor()
      // A programmatic settings change must dismiss even without an outside click.
      await settings.getByRole('switch', { name: 'Disabled' }).evaluate((el) => el.click())
      await closed()
      await toggle('Disabled')
      assert.equal(await trigger.getAttribute('aria-expanded'), 'false')
    }
  }
  if (name === 'Tooltip') {
    const favorite = button('Favorite')
    const complete = button('Complete')
    await favorite.scrollIntoViewIfNeeded()
    const left = await favorite.boundingBox()
    const right = await complete.boundingBox()
    const mid = (left.x + left.width + right.x) / 2
    // Click inside the visual gap, near the rounded corners of both buttons.
    assert.ok(right.x - left.x - left.width >= 8)
    await page.mouse.click(mid - 2, left.y + 2)
    assert.equal(await favorite.getAttribute('aria-pressed'), 'true')
    assert.equal(await complete.getAttribute('aria-pressed'), 'false')
    await page.mouse.click(mid + 2, left.y + 2)
    assert.equal(await complete.getAttribute('aria-pressed'), 'true')
    await complete.focus()
    await favorite.focus()
    await visiblePanel(stage.getByRole('tooltip'))
    await key('Escape')
    await closed()
    await focused(favorite)
  }
  if (name === 'Accordion') {
    const summaries = stage.locator('summary')
    await summaries.first().press('Enter')
    await summaries.last().press('Space')
    assert.deepEqual(
      await stage.locator('details').evaluateAll((list) => list.map((d) => d.open)),
      [false, true],
    )
  }
  if (name === 'Tabs') {
    const viewport = page.viewportSize()
    const list = stage.getByRole('tablist')
    await list.evaluate((el) => {
      el.parentElement.style.width = '180px'
    })
    let previous
    for (const width of [320, 375, 1280]) {
      await page.setViewportSize({ ...viewport, width })
      const dimensions = await list.evaluate((el) => {
        const tab = el.querySelector('[role=tab]')
        const style = getComputedStyle(tab)
        return [
          el.clientWidth,
          el.scrollWidth,
          style.fontSize,
          style.paddingInline,
          tab.offsetHeight,
        ]
      })
      assert.equal(dimensions[0], 180)
      assert.equal(dimensions[1], 180)
      if (previous) assert.deepEqual(dimensions, previous)
      previous = dimensions
    }
    await list.evaluate((el) => el.parentElement.style.removeProperty('width'))
    await page.setViewportSize({ ...viewport, width: 960 })
    await list.scrollIntoViewIfNeeded()
    for (const dir of ['rtl', 'ltr']) {
      await list.evaluate((el, dir) => (el.dir = dir), dir)
      const tabs = await list.getByRole('tab').all()
      const [left, right] = (await Promise.all(tabs.map((tab) => tab.boundingBox()))).sort(
        (a, b) => a.x - b.x,
      )
      const gap = right.x - left.x - left.width
      assert.ok(gap >= 10)
      const mid = right.x - gap / 2
      await page.mouse.click(mid + 2, left.y + 3)
      assert.equal(await tabs[1].getAttribute('aria-selected'), 'true')
      await page.mouse.click(mid - 2, left.y + 3)
      assert.equal(await tabs[dir === 'ltr' ? 0 : 2].getAttribute('aria-selected'), 'true')
    }
    await list.evaluate((el) => el.removeAttribute('dir'))
    await page.setViewportSize(viewport)
    await toggle('Disable shared')
    assert.ok(await role('tab', 'Shared').isDisabled())
    await role('tab', 'Files').press('ArrowRight')
    await focused(role('tab', 'Trash'))
    assert.equal(await role('tab', 'Trash').getAttribute('aria-selected'), 'true')
    await key('Home')
    await focused(role('tab', 'Files'))
    await stage.locator('[role=tablist]').evaluate((el) => (el.dir = 'rtl'))
    await key('ArrowLeft')
    await focused(role('tab', 'Trash'))
  }
}

// Pointer emulation covers the touch hit areas. The visibility event is simulated
// so that the timer test is independent of which CI window has focus.
export async function checkTouchCatalog(browser, root) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  })
  page.setDefaultTimeout(4500)
  try {
    await page.goto(root + 'ui?component=Checkbox')
    const stage = page.locator('.cat-stage')
    const select = async (name) => {
      await page.getByRole('combobox', { name: 'Choose component' }).selectOption(name)
      await page.getByRole('heading', { name, exact: true }).first().waitFor()
    }
    const size = async (target, min) => {
      await target.waitFor()
      const rect = await target.boundingBox()
      assert.ok(rect.height >= min && rect.width >= min, JSON.stringify(rect))
    }
    for (const name of ['Checkbox', 'Radio', 'Switch']) {
      await select(name)
      const row = stage.locator('label').last()
      await size(row, 44)
      const input = row.locator('input')
      const original = await input.isChecked()
      await row.tap()
      assert.equal(await input.isChecked(), !original)
    }
    await select('Slider')
    await size(stage.getByRole('slider'), 44)
    await select('Tabs')
    const tab = stage.getByRole('tab', { name: 'Trash' })
    await size(tab, 44)
    await tab.tap()
    assert.equal(await tab.getAttribute('aria-selected'), 'true')
    await select('Combobox')
    const assignee = stage.getByRole('combobox', { name: 'Assignee' })
    await assignee.fill('Ada')
    const unavailable = stage.getByRole('option', { name: /Ada Grant/ })
    await unavailable.scrollIntoViewIfNeeded()
    await unavailable.tap({ force: true })
    assert.equal(await assignee.inputValue(), 'Ada')
    assert.equal(await assignee.getAttribute('aria-expanded'), 'true')
    await assignee.press('Escape')
    await select('MultiSelect')
    const input = await stage.getByRole('combobox', { name: 'Topics' }).boundingBox()
    const trigger = stage.getByRole('button', { name: 'Show Topics' })
    await size(trigger, 32)
    const arrow = await trigger.boundingBox()
    assert.ok(
      arrow.x > input.x && Math.abs(arrow.y + arrow.height / 2 - input.y - input.height / 2) < 1,
    )
    const remove = stage.getByRole('button', { name: 'Remove Design' })
    await size(remove, 32)
    await remove.tap()
    await remove.waitFor({ state: 'detached' })
    await select('ContextMenu')
    await stage.getByRole('button', { name: 'File actions' }).tap()
    await stage.getByRole('menuitem', { name: 'Add star' }).tap()
    await stage.getByText('Inbox · Starred').waitFor()
    await select('Toast')
    const now = new Date('2026-01-01T10:00:00Z')
    await page.clock.install({ time: now })
    await page.clock.pauseAt(new Date(now.getTime() + 1000))
    const visibility = (hidden) =>
      page.evaluate((hidden) => {
        if (hidden) Object.defineProperty(document, 'hidden', { configurable: true, value: true })
        else delete document.hidden
        document.dispatchEvent(new Event('visibilitychange'))
      }, hidden)
    await stage.getByRole('button', { name: 'Show toast' }).evaluate((el) => el.click())
    const status = stage.getByRole('status')
    await page.clock.runFor(1500)
    await visibility(true)
    await page.clock.runFor(5000)
    await visibility(false)
    await page.clock.runFor(2200)
    assert.equal(await status.textContent(), 'Changes saved')
    await page.clock.runFor(350)
    assert.equal(await status.textContent(), '')
  } finally {
    await page.close()
  }
}
