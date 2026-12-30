import assert from 'node:assert/strict'

export async function checkCraftDrag(page) {
  const row = page.locator('.cr-drag')
  await row.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  const free = row.getByRole('separator', { name: 'Free split' })
  const split = row.getByRole('separator', { name: 'Assisted split' })
  const position = (divider) => divider.getAttribute('aria-valuenow')
  async function drag(divider, offset, vertical = false) {
    const area = await divider.locator('..').boundingBox()
    const box = await divider.boundingBox()
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    const endX = vertical ? x : area.x + area.width / 2 + offset
    const endY = vertical ? area.y + area.height / 2 + offset : y
    await page.mouse.move(endX, endY, { steps: 5 })
    // The SDK batches pointer moves into animation frames.
    await page.evaluate(() => new Promise(requestAnimationFrame))
  }
  await drag(free, -4)
  await page.mouse.up()
  assert.ok(Number(await position(free)) < 50)
  await drag(split, -4)
  assert.equal(await split.getAttribute('data-snap'), '')
  assert.ok(Number(await position(split)) < 50)
  await page.mouse.up()
  assert.equal(await position(split), '50')
  await split.press('ArrowRight')
  assert.equal(await position(split), '51')
  await drag(split, -20)
  await page.keyboard.press('Escape')
  await page.mouse.up()
  assert.equal(await position(split), '51')

  await page.getByRole('switch', { name: 'Stack panes' }).click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  try {
    await drag(split, -2, true)
    assert.equal(await split.getAttribute('data-snap'), '')
    assert.equal(await split.locator('span').evaluate((el) => getComputedStyle(el).scale), 'none')
    await page.mouse.up()
    assert.equal(await position(split), '50')
    await split.press('ArrowUp')
    assert.equal(await position(split), '49')
  } finally {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  }

  const slider = row.getByRole('slider', { name: 'Level · Assisted' })
  assert.equal(await slider.evaluate((el) => el.list.options[0].value), '50')
  await slider.click()
  assert.equal(await slider.inputValue(), '50')
  await slider.press('ArrowLeft')
  assert.equal(await slider.inputValue(), '49')
}
