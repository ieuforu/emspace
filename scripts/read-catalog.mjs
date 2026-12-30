import assert from 'node:assert/strict'
import { catalog } from '../apps/docs/src/catalog/directory.ts'

// Both the skill and package checks consume the exact TSX a user can copy.
export async function* readCatalog(page, rootUrl) {
  await page.goto(rootUrl + 'ui')
  const directory = page.getByRole('combobox', { name: 'Choose component' })
  await directory.waitFor()
  const names = await directory.locator('option').allTextContents()
  assert.deepEqual(
    names,
    catalog.map((item) => item.name),
  )
  for (const item of catalog) {
    const { name } = item
    assert.match(name, /^[A-Z]\w*$/)
    await directory.selectOption(name)
    await page.getByRole('heading', { name, exact: true }).first().waitFor()
    const source = await page.locator('.cat-code code').textContent()
    assert.ok(source.includes('<' + name) && source.includes('emspace/styles.css'), name)
    const [usage, keyboard] = await page.locator('.cat-notes p').allTextContents()
    assert.ok(usage, name)
    yield { ...item, source, usage, keyboard }
  }
}
