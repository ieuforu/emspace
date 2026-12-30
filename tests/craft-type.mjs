import assert from 'node:assert/strict'

export async function checkCraftType(page) {
  const section = page.locator('[aria-labelledby=cr-type]')
  const columns = section.locator('.cr-reading > span')
  const [original, adjusted] = await columns.allTextContents()
  assert.equal(adjusted, original)
  assert.ok(adjusted.includes('Local列车每天06:18'))
  const spacing = await columns.last().evaluate((el) => {
    const style = getComputedStyle(el)
    return [
      style.lineBreak,
      !CSS.supports('text-autospace', 'normal') || style.textAutospace === 'normal',
      !CSS.supports('text-spacing-trim', 'trim-start') || style.textSpacingTrim === 'trim-start',
    ]
  })
  assert.deepEqual(spacing, ['strict', true, true])

  const width = section.getByRole('slider', { name: 'Column width' })
  const phrases = section.locator('[data-ui-keep]')
  for (const key of ['Home', 'End']) {
    await width.press(key)
    assert.deepEqual(await phrases.allTextContents(), ['38 km', '看日出'])
    const lines = await phrases.evaluateAll((items) =>
      items.map((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        return new Set([...range.getClientRects()].map((rect) => rect.top)).size
      }),
    )
    assert.deepEqual(lines, [1, 1])
  }
  await section.getByRole('switch', { name: 'Highlight distance' }).click()
  assert.equal(await section.locator('[data-highlight]').count(), 0)
}
