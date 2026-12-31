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

  // Both submissions must happen before Solid flushes the pending state.
  const firstAddress = 'first@example.com'
  await email(b).fill(firstAddress)
  await email(b).evaluate((input) => {
    input.form.requestSubmit()
    input.form.requestSubmit()
  })
  const firstInvitation = b.getByText(firstAddress, { exact: true })
  await firstInvitation.first().waitFor()

  const team = b.getByRole('combobox', { name: '加入团队' })
  await b.getByRole('button', { name: '切换团队列表' }).waitFor()
  await team.fill('设计')
  const panel = b.locator('[data-slot="combobox-content"]')
  await b.getByRole('option', { name: '设计' }).waitFor()
  const height = (await panel.boundingBox()).height
  await team.fill('摄影')
  await b.getByRole('status').filter({ hasText: '没有匹配的团队' }).waitFor()
  assert.equal((await panel.boundingBox()).height, height)
  await team.press('Enter')
  assert.equal(await team.inputValue(), '摄影')
  assert.ok(await team.evaluate((el) => el.matches(':focus')))
  const add = async (name) => {
    await team.fill(name)
    await b.getByRole('option', { name }).waitFor()
    await team.press('Enter')
    await team.press('Escape')
  }
  await add('设计')
  assert.equal(await team.getAttribute('placeholder'), '再选一个')
  await b.getByRole('button', { name: '移除设计团队' }).click()
  assert.ok(await team.evaluate((el) => el.matches(':focus')))
  await add('设计')
  await add('产品')
  await b.getByText('移除后可更换 · 2 / 2').waitFor()
  assert.equal(await team.getAttribute('placeholder'), '已达上限')
  await team.fill('工程')
  assert.equal(await b.getByRole('option', { name: '工程' }).getAttribute('aria-disabled'), 'true')
  await team.press('Escape')
  const address = 'sample@example.com'
  for (const sample of [a, b]) {
    await email(sample).fill(address)
    await send(sample).press('Enter')
    await sample.locator('[aria-busy="true"]').first().waitFor()
    await sample.getByText(address, { exact: true }).waitFor()
    assert.equal(await send(sample).evaluate((el) => el.matches(':focus')), sample === b)
  }
  await b.getByText('只读 · 设计、产品').waitFor()
  assert.equal(await firstInvitation.count(), 1)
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
