import assert from 'node:assert/strict'

export async function checkTheme(browser, root) {
  const context = await browser.newContext({ colorScheme: 'dark' })
  context.setDefaultTimeout(4500)
  try {
    const page = await context.newPage()
    const other = await context.newPage()
    await Promise.all([page.goto(root + 'tokens'), other.goto(root)])
    const mode = (tab, name) => tab.getByRole('button', { name: name + ' mode', exact: true })
    await mode(page, 'Light').waitFor()
    await mode(other, 'Light').waitFor()
    await page.emulateMedia({ colorScheme: 'light' })
    await mode(page, 'Dark').waitFor()
    await page.getByRole('button', { name: 'Customize' }).click()
    const appearance = page.getByRole('combobox', { name: 'Appearance' })
    assert.equal(await appearance.inputValue(), 'system')
    await appearance.selectOption('light')
    await mode(other, 'Dark').waitFor()
    await appearance.selectOption('dark')
    await mode(other, 'Light').waitFor()
    assert.equal(await other.locator('html').getAttribute('data-theme'), 'dark')

    // Test restoration while the app bundle is still unavailable.
    await other.emulateMedia({ colorScheme: 'light' })
    await other.route('**/*.js', (route) => route.abort())
    await other.reload()
    assert.equal(await other.locator('html').getAttribute('data-theme'), 'dark')
    assert.equal(
      await other.locator('html').evaluate((el) => getComputedStyle(el).colorScheme),
      'dark',
    )
    assert.deepEqual(
      await page.evaluate(() => {
        const outer = document.createElement('div')
        const inner = document.createElement('div')
        outer.dataset.scheme = 'light'
        inner.dataset.theme = 'dark'
        outer.append(inner)
        document.body.append(outer)
        const modes = [outer, inner].map((el) => getComputedStyle(el).colorScheme)
        outer.remove()
        return modes
      }),
      ['light', 'dark'],
    )
    await appearance.selectOption('system')
    await mode(page, 'Dark').waitFor()
    assert.equal(await page.locator('html').getAttribute('data-theme'), null)
    await page.emulateMedia({ colorScheme: 'dark' })
    await mode(page, 'Light').waitFor()
  } finally {
    await context.close()
  }
}
