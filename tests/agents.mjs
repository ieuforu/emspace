import assert from 'node:assert/strict'

export async function checkAgents(page) {
  const role = (type, name) => page.getByRole(type, { name, exact: true })
  const button = (name) => role('button', name)
  await role('link', 'Agents').click()
  await role('heading', 'Agents').waitFor()
  await role('tab', 'Claude Code').click()
  await page.getByText('.claude/skills/', { exact: true }).waitFor()
  await role('tab', 'Codex').click()
  await page.getByText('.agents/skills/', { exact: true }).waitFor()
  await button('320px').click()
  const a = role('group', 'Library only')
  const b = role('group', 'With skill')
  const stacked = (sample) =>
    sample
      .getByRole('radio')
      .evaluateAll(
        ([first, last]) =>
          first.getBoundingClientRect().top < last.getBoundingClientRect().top - 10,
      )
  assert.equal(await stacked(a), false)
  assert.equal(await stacked(b), true)
  await button('390px').click()
  assert.equal(await stacked(b), false)

  const email = (sample) => sample.getByRole('textbox', { name: '邮箱地址' })
  const send = (sample) => sample.getByRole('button', { name: '发送邀请' })
  await send(b).click()
  assert.equal(await email(b).getAttribute('aria-invalid'), 'true')
  const team = b.getByRole('combobox', { name: '加入团队' })
  for (const name of ['设计', '产品']) {
    await team.fill(name)
    await b.getByRole('option', { name }).waitFor()
    await team.press('Enter')
    await team.press('Escape')
  }
  await b.getByText('选填 · 2 / 2').waitFor()
  const address = 'sample@example.com'
  for (const sample of [a, b]) {
    await email(sample).fill(address)
    await send(sample).press('Enter')
    await sample.locator('[aria-busy="true"]').first().waitFor()
    await sample.getByText(address, { exact: true }).waitFor()
    assert.equal(await send(sample).evaluate((el) => el.matches(':focus')), sample === b)
  }
  await b.getByText('只读 · 设计、产品').waitFor()
  await email(b).fill(address.toUpperCase())
  await email(b).press('Enter')
  await b.getByText('已向这个邮箱发送过邀请。').waitFor()

  await page.setViewportSize({ width: 320, height: 720 })
  await button('Library only').click()
  assert.ok(await a.isVisible())
  assert.ok(!(await b.isVisible()))
  await button('With skill').click()
  assert.equal(await email(b).inputValue(), address.toUpperCase())
}
