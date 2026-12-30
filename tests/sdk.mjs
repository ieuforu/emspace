import assert from 'node:assert/strict'

// Exercise the public examples, including the same controls and form fields users get.
export async function checkSdk(page, name, audit, visiblePanel) {
  const stage = page.locator('.cat-stage')
  const role = (type, name) => stage.getByRole(type, { name, exact: true })
  const toggleDisabled = () =>
    page.locator('.cat-settings').getByText('Disabled', { exact: true }).click()
  const key = (k) => page.keyboard.press(k)
  const waitClosed = () =>
    stage.locator('[popover]:popover-open').first().waitFor({ state: 'detached' })
  if (name === 'DatePicker') {
    await page.getByRole('combobox', { name: 'Period', exact: true }).selectOption('Q1 2024')
    const trigger = stage.getByRole('button', { name: /^Due date,/ })
    const due = stage.locator('input[name="due"]')
    const calendar = stage.getByRole('dialog')
    const showIcon = page
      .locator('.cat-settings')
      .getByRole('switch', { name: 'Trigger show icon' })
    await trigger.locator('[data-icon=calendar]').waitFor()
    await showIcon.click()
    assert.equal(await trigger.locator('svg').count(), 0)
    await showIcon.click()
    // A cold dev server must already have the panel styles before the lazy
    // calendar module triggers a StyleX update.
    const styles = Promise.withResolvers()
    if (process.env.USE_DEV_SERVER) {
      await page.route(
        /\/virtual:stylex\.css\?/,
        async (route) => {
          await styles.promise
          await route.continue()
        },
        { times: 1 },
      )
    }
    try {
      await trigger.click()
      await visiblePanel(calendar)
      assert.equal(await calendar.evaluate((el) => el.offsetWidth), 234, 'Calendar first open')
    } finally {
      styles.resolve()
    }
    await stage.locator('[data-date="2024-01-31"]:focus').waitFor()
    const dates = calendar.locator('[data-date]')
    assert.equal(await dates.count(), 31)
    assert.equal(await dates.first().getAttribute('data-date'), '2024-01-01')
    assert.ok(await dates.first().isEnabled())
    assert.equal(await calendar.locator('[data-date="2023-12-31"]').count(), 0)
    assert.equal(await role('button', 'Today').isDisabled(), true)
    await key('PageDown')
    await stage.locator('[data-date="2024-02-29"]:focus').waitFor()
    assert.equal(await due.inputValue(), '2024-01-31')
    await key('Enter')
    await waitClosed()
    assert.equal(await due.inputValue(), '2024-02-29')
    const viewport = page.viewportSize()
    await page.setViewportSize({ width: 320, height: 680 })
    const fontSize = await page.evaluate(() => {
      const root = document.documentElement
      const previous = root.style.fontSize
      root.style.fontSize = '200%'
      return previous
    })
    await trigger.click()
    await visiblePanel(calendar)
    await stage.locator('[data-date="2024-02-29"]:focus').waitFor()
    await page.waitForFunction(() => {
      const day = document.activeElement
      const panel = day.closest('[role=dialog]')
      if (!panel) return false
      const { top, bottom } = day.getBoundingClientRect()
      const bounds = panel.getBoundingClientRect()
      return top >= bounds.top && bottom <= bounds.bottom && panel.scrollWidth <= panel.clientWidth
    })
    await key('Escape')
    await waitClosed()
    await page.evaluate((size) => {
      document.documentElement.style.fontSize = size
    }, fontSize)
    await page.setViewportSize(viewport)
    await toggleDisabled()
    assert.equal(await trigger.isDisabled(), true)
    assert.equal(await due.isDisabled(), true)
    await toggleDisabled()
    assert.equal(await due.inputValue(), '2024-02-29')
    await trigger.click()
    await role('button', 'Clear').click()
    await waitClosed()
    assert.equal(await due.inputValue(), '')
    assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  }
  if (name === 'Menu') {
    const trigger = role('button', 'Move to')
    await trigger.press('ArrowDown')
    await role('menuitem', 'Projects').press('ArrowRight')
    await visiblePanel(role('menu', 'Projects'))
    await key('Escape')
    await role('menu', 'Projects').waitFor({ state: 'hidden' })
    assert.ok(await role('menu', 'Move to').isVisible())
    await key('Escape')
    await waitClosed()
    assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  }
  if (name === 'ContextMenu') {
    const doc = role('group', 'File actions')
    const menu = role('menu', 'File actions')
    await doc.click({ button: 'right' })
    await visiblePanel(menu)
    await role('menuitem', 'Add star').click()
    await waitClosed()
    await stage.getByText('Inbox · Starred').waitFor()
    await doc.press('Shift+F10')
    await visiblePanel(menu)
    await role('menuitem', 'Move to').press('ArrowRight')
    await visiblePanel(role('menu', 'Move to'))
    await role('menuitem', 'Archive').click()
    await waitClosed()
    await stage.getByText('Archive · Starred').waitFor()
    const button = role('button', 'File actions')
    await button.click()
    await audit()
    await role('menuitem', 'Remove star').click()
    await waitClosed()
    await stage.getByText('Archive', { exact: true }).waitFor()
  }
  if (name === 'MultiSelect') {
    const box = role('combobox', 'Topics')
    const values = () =>
      stage
        .locator('input[type=hidden][name=topics]')
        .evaluateAll((nodes) => nodes.filter((n) => !n.disabled).map((n) => n.value))
    assert.deepEqual(await values(), ['design', 'product'])
    const chips = stage.locator('[data-slot="combobox-chips"]')
    const shadow = () =>
      chips.evaluate(async (el) => {
        await Promise.allSettled(el.getAnimations().map((a) => a.finished))
        return getComputedStyle(el).boxShadow
      })
    await box.focus()
    assert.match(await shadow(), /0px 0px 0px 3px/)
    await box.fill('wri')
    await role('option', 'Writing').waitFor()
    // The SDK mounts the options one frame before the fade-in starts.
    // Wait for the open panel to be opaque before measuring text contrast.
    await page.waitForFunction(() => {
      const panel = document.querySelector('[data-slot="combobox-content"][data-open]')
      return panel && getComputedStyle(panel).opacity === '1'
    })
    await audit()
    await key('Enter')
    assert.deepEqual(await values(), ['design', 'product', 'writing'])
    await box.fill('res')
    assert.equal(await role('option', 'Research').getAttribute('aria-disabled'), 'true')
    await key('Enter')
    assert.deepEqual(await values(), ['design', 'product', 'writing'])
    await box.fill('')
    await key('Escape')
    await waitClosed()
    await key('Backspace')
    assert.deepEqual(await values(), ['design', 'product'])
    await role('button', 'Remove Design').click()
    assert.deepEqual(await values(), ['product'])
    await box.fill('unknown')
    await stage.getByText('No results').waitFor()
    await key('Enter')
    assert.deepEqual(await values(), ['product'])
    await key('Escape')
    await waitClosed()
    await toggleDisabled()
    assert.ok(await box.isDisabled())
    await page.mouse.move(0, 0)
    const disabled = await shadow()
    await chips.hover()
    assert.equal(await shadow(), disabled)
    assert.deepEqual(await values(), [])
    await toggleDisabled()
    assert.deepEqual(await values(), ['product'])
  }
  if (name === 'Resizable') {
    const divider = role('separator', 'Resize notes')
    const value = async () => Number(await divider.getAttribute('aria-valuenow'))
    await divider.press('ArrowRight')
    assert.equal(await value(), 41)
    await divider.press('Enter')
    assert.equal(await value(), 0)
    await divider.press('Enter')
    assert.equal(await value(), 41)
    await divider.scrollIntoViewIfNeeded()
    const box = await divider.boundingBox()
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 34, y, { steps: 6 })
    await page.mouse.up()
    assert.ok((await value()) > 41)
    await page.getByRole('combobox', { name: 'Orientation' }).selectOption('vertical')
    const before = await value()
    await divider.press('ArrowDown')
    assert.ok((await value()) > before)
    await audit()
  }
}
