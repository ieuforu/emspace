import assert from 'node:assert/strict'

// Desktop WebKit doesn't implement iOS browser chrome. Exercise the iOS branch
// here and verify the status and tool bars separately in Mobile Safari.
export async function checkPageScrim(browser, root) {
  const page = await browser.newPage({ viewport: { width: 402, height: 714 }, hasTouch: true })
  page.setDefaultTimeout(4500)
  try {
    await page.addInitScript(() => {
      const supports = CSS.supports.bind(CSS)
      CSS.supports = (...args) => args[0] === '-webkit-touch-callout' || supports(...args)
    })
    const dialog = page.locator('dialog[data-ui-modal]')
    const canvas = () =>
      page.evaluate(() => ({
        top: scrollY,
        height: document.documentElement.scrollHeight,
        color: getComputedStyle(document.documentElement).backgroundColor,
        header: getComputedStyle(document.querySelector('.ds-top')).backgroundColor,
        scrim: getComputedStyle(document.documentElement, '::after').content,
      }))
    for (const component of ['Dialog', 'Drawer', 'Command']) {
      await page.goto(new URL('ui?component=' + component, root).href)
      const trigger = page.locator('.cat-stage button').first()
      await trigger.waitFor()
      await page.evaluate(() => scrollTo(0, 150))
      for (const reducedMotion of ['no-preference', 'reduce']) {
        await page.emulateMedia({ reducedMotion })
        const before = await canvas()
        await trigger.tap()
        await dialog.waitFor()
        await page.waitForFunction(
          () =>
            getComputedStyle(document.documentElement, '::after').opacity === '1' &&
            document.querySelector('dialog:modal[data-visible]') &&
            !document.documentElement.getAnimations().length,
        )
        const during = await canvas()
        assert.equal(during.height, before.height)
        assert.equal(during.header, during.color)
        assert.notEqual(during.color, before.color)
        assert.ok(
          await dialog.evaluate((node) => {
            const html = document.documentElement
            const mask = getComputedStyle(html, '::after')
            return (
              getComputedStyle(node, '::backdrop').display === 'none' &&
              getComputedStyle(html).overflow === 'hidden' &&
              mask.position === 'absolute' &&
              Math.abs(parseFloat(mask.height) - html.scrollHeight) < 1 &&
              node.contains(document.activeElement)
            )
          }),
        )
        // Stand in for panning caused by the on-screen keyboard.
        await page.evaluate(() => scrollTo(0, 64))
        await page.keyboard.press('Escape')
        await dialog.waitFor({ state: 'detached' })
        assert.deepEqual(await canvas(), before)
        await page.locator('.ds-mode[aria-label$=" mode"]').tap()
      }
    }

    // Navigating from a command must not scroll the destination back to
    // the previous page's keyboard anchor.
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.evaluate(() => scrollTo(0, 300))
    await page.keyboard.press('Control+k')
    const input = page.getByRole('combobox', { name: 'Search library' })
    await input.fill('Typography')
    await page.getByRole('option', { name: 'Typography', exact: true }).tap()
    await page.waitForURL('**/typography')
    await dialog.waitFor({ state: 'detached' })
    assert.equal(await page.evaluate(() => scrollY), 0)
  } finally {
    await page.close()
  }
}
