import assert from 'node:assert/strict'
import { checkCraftType } from './craft-type.mjs'
import { checkCraftDrag } from './craft-drag.mjs'

export async function checkCraft(page) {
  const slider = (name) => page.getByRole('slider', { name, exact: true })
  const toggle = (name) => page.getByRole('switch', { name, exact: true }).click()
  const frames = page.locator('.cr-frame > div')
  const corners = () =>
    frames.evaluateAll((items) => items.map((el) => getComputedStyle(el).borderTopLeftRadius))
  await slider('Inset').press('End')
  assert.deepEqual(await corners(), ['36px', '20px'])
  await slider('Outer radius').press('Home')
  assert.deepEqual(await corners(), ['16px', '0px'])
  await toggle('Show artwork')
  assert.equal(await frames.locator('svg').count(), 0)
  assert.notEqual(
    await frames.first().evaluate((el) => getComputedStyle(el).backgroundColor),
    'rgba(0, 0, 0, 0)',
  )

  const icons = page.locator('.cr-small [data-icon] path')
  async function checkCenters(offset) {
    const centers = await icons.evaluateAll((paths) =>
      paths.map((path) => {
        const art = path.getBoundingClientRect()
        const box = path.closest('.cr-small').getBoundingClientRect()
        return art.left + art.width / 2 - box.left - box.width / 2
      }),
    )
    assert.ok(
      Math.abs(centers[0]) < 0.05 && Math.abs(centers[1] - offset) < 0.05,
      JSON.stringify(centers),
    )
  }
  await checkCenters(1)
  await slider('Horizontal offset').press('End')
  await checkCenters(3)
  await toggle('Center guides')
  assert.equal(await page.locator('.cr-large > path').count(), 0)

  const warnings = page.locator('.cr-status-icons [data-icon=warning]')
  const [original, adjusted] = await warnings.evaluateAll((icons) =>
    icons.map((icon) => {
      const { y, height } = icon.querySelector('path').getBBox()
      return { top: y, base: y + height, stroke: icon.getAttribute('stroke-width') }
    }),
  )
  assert.ok(original.top - adjusted.top > 1)
  assert.ok(Math.abs(original.base - adjusted.base) < 0.01)
  assert.equal(adjusted.stroke, original.stroke)
  const alertGeometry = () =>
    page.locator('.cr-notice [role=note]').evaluate((el) => {
      const icon = el.querySelector('[data-icon=warning]')
      const text = icon.parentElement.nextElementSibling
      return {
        top: icon.querySelector('path').getBBox().y,
        width: icon.getBoundingClientRect().width,
        inset: text.getBoundingClientRect().left - el.getBoundingClientRect().left,
      }
    })
  const notice = await alertGeometry()
  assert.equal(notice.top, adjusted.top)
  assert.equal(notice.width, 20)
  await toggle('Adjust alert icon')
  assert.deepEqual(await alertGeometry(), { ...notice, top: original.top })
  await toggle('Circle guides')
  assert.equal(await page.locator('.cr-circle-guide').count(), 0)
  for (const [key, size] of [
    ['Home', 12],
    ['End', 24],
  ]) {
    await slider('Icon size').press(key)
    const widths = await page
      .locator('.cr-status-icons svg')
      .evaluateAll((icons) => icons.map((icon) => icon.getBoundingClientRect().width))
    assert.deepEqual(widths, Array(6).fill(size))
  }

  const links = page.locator('.cr-link-edge')
  for (const end of [false, true]) {
    if (end) await toggle('Align to end')
    for (const large of [false, true]) {
      if (large) await toggle('Large link')
      const offsets = await links.evaluateAll(
        (items, end) =>
          items.map((el) => {
            const edge = (node) => {
              const range = document.createRange()
              range.selectNodeContents(node)
              const rect = range.getBoundingClientRect()
              return end ? -rect.right : rect.left
            }
            return edge(el.querySelector('a')) - edge(el.querySelector('strong'))
          }),
        end,
      )
      assert.ok(offsets[0] > 0 && Math.abs(offsets[1]) < 0.1, JSON.stringify(offsets))
    }
    await toggle('Large link')
  }

  const columns = page.locator('.cr-column')
  async function checkBadges(padding, rtl = false) {
    const geometry = await columns.evaluateAll(
      (items, rtl) =>
        items.map((column) => {
          column.dir = rtl ? 'rtl' : 'ltr'
          const [title, badge, detail] = column.children
          const start = (node) => {
            const range = document.createRange()
            range.selectNodeContents(node)
            const rect = range.getBoundingClientRect()
            return rtl ? -rect.right : rect.left
          }
          return [start(badge) - start(title), start(detail) - start(title), badge.offsetWidth]
        }),
      rtl,
    )
    assert.equal(geometry.length, 2)
    for (const [i, [offset, detail]] of geometry.entries()) {
      assert.ok(Math.abs(offset - (i === 0 ? padding : 0)) < 0.1, JSON.stringify(geometry))
      assert.ok(Math.abs(detail) < 0.1)
    }
    assert.equal(geometry[0][2], geometry[1][2])
  }
  await checkBadges(8)
  await slider('Badge padding').press('End')
  await checkBadges(16)
  await checkBadges(16, true)
  await toggle('Chinese sample')
  await columns.last().getByText('已发布').waitFor()
  await checkBadges(16)
  await toggle('Alignment guides')
  assert.equal(
    await columns.first().evaluate((el) => getComputedStyle(el, '::after').content),
    'none',
  )
  await slider('Badge padding').press('Home')
  await checkBadges(0)

  const pickers = page.locator('.cr-picker select')
  const ring = (picker) => picker.evaluate((el) => getComputedStyle(el).outlineStyle)
  await pickers.first().click()
  await page.keyboard.press('Escape')
  assert.equal(await ring(pickers.first()), 'solid')
  await page.keyboard.press('Tab')
  assert.equal(await ring(pickers.last()), 'solid')
  await pickers.last().click()
  await page.keyboard.press('Escape')
  assert.equal(await ring(pickers.last()), 'none')
  await page.keyboard.press('ArrowDown')
  assert.equal(await ring(pickers.last()), 'solid')
  await page.keyboard.press('Escape')

  await checkButtonColors(page)
  await toggle('Hold all buttons')
  const scales = () =>
    page.locator('.cr-press button').evaluateAll(async (buttons) => {
      await Promise.allSettled(
        buttons.flatMap((el) => el.getAnimations({ subtree: true }).map((a) => a.finished)),
      )
      return buttons.map((el) => {
        if (getComputedStyle(el).transform !== 'none') throw Error('Button target moved')
        const transform = getComputedStyle(el, '::after').transform
        return transform === 'none' ? 1000 : Math.round(1000 * new DOMMatrix(transform).a)
      })
    })
  assert.deepEqual(await scales(), [975, 975, 975, 970, 975, 980])
  await toggle('Magnify press ×5')
  assert.deepEqual(await scales(), [875, 875, 875, 850, 875, 900])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.deepEqual(await scales(), Array(6).fill(1000))
  await toggle('Hold all buttons')
  await toggle('Magnify press ×5')
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  const saves = page.locator('.cr-loading').getByRole('button', { name: 'Save changes' })
  const widths = () => saves.evaluateAll((buttons) => buttons.map((el) => el.offsetWidth))
  const idle = await widths()
  await saves.last().press('Space')
  await page.locator('.cr-loading button[aria-busy="true"]:focus').waitFor()
  const busy = await widths()
  assert.ok(busy[0] < idle[0])
  assert.equal(busy[1], idle[1])
  await page.keyboard.press('Enter')
  await page.locator('.cr-loading button[aria-busy]').first().waitFor({ state: 'detached' })
  assert.deepEqual(await widths(), idle)
  assert.ok(await saves.last().evaluate((el) => el.matches(':focus')))

  await checkResponsive(page)
  await checkControlSurfaces(page)
  await checkCraftType(page)
  await checkCraftDrag(page)

  const fields = page.locator('.cr-wrap [role=combobox]')
  const aligned = () =>
    fields.evaluateAll((inputs) =>
      inputs.map((input) => {
        const field = input.getBoundingClientRect()
        const trigger = input.nextElementSibling.getBoundingClientRect()
        return Math.abs(field.y + field.height / 2 - trigger.y - trigger.height / 2) < 1
      }),
    )
  assert.deepEqual(await aligned(), [false, true])
  await slider('Field width').press('End')
  assert.deepEqual(await aligned(), [true, true])
  await slider('Field width').press('Home')
  assert.equal((await aligned())[1], true)
  await fields.last().fill('wri')
  await page.getByRole('option', { name: 'Writing' }).waitFor()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  assert.equal(
    await page.locator('.cr-wrap').getByRole('button', { name: 'Remove Writing' }).count(),
    2,
  )

  const menuHeights = () =>
    page
      .locator('.cr-result > div')
      .evaluateAll((panels) => panels.map((panel) => panel.getBoundingClientRect().height))
  const empty = await menuHeights()
  await toggle('No matches')
  const match = await menuHeights()
  assert.equal(match[0], match[1])
  assert.ok(empty[0] > match[0])
  assert.equal(empty[1], match[1])
  await toggle('No matches')

  const grouped = page.locator('.cr-timing figure').last()
  const button = (name) => grouped.getByRole('button', { name })
  const hint = grouped.locator('[role=tooltip]:popover-open')
  await toggle('Show hit areas')
  await button('Bold').hover()
  await hint.waitFor()
  assert.equal(await hint.textContent(), 'Toggle bold')
  assert.equal(await hint.getAttribute('data-instant'), null)
  const italic = await button('Italic').boundingBox()
  await page.mouse.move(italic.x - 2, italic.y + 2)
  assert.deepEqual(await hint.allTextContents(), ['Toggle italic'])
  assert.equal(await hint.evaluate((el) => getComputedStyle(el).transitionProperty), 'none')
  await page.mouse.click(italic.x - 2, italic.y + 2)
  await hint.waitFor({ state: 'hidden' })
  const sample = grouped.locator('.cr-text')
  assert.equal(await sample.evaluate((el) => getComputedStyle(el).fontStyle), 'italic')
  await button('Italic').focus()
  // macOS WebKit uses Option-Tab to include buttons in sequential navigation.
  const macWebKit =
    process.platform === 'darwin' && page.context().browser().browserType().name() === 'webkit'
  await page.keyboard.press(macWebKit ? 'Alt+Tab' : 'Tab')
  await hint.waitFor()
  assert.equal(await hint.textContent(), 'Toggle underline')
  await page.keyboard.press('Escape')
  await hint.waitFor({ state: 'hidden' })
  assert.ok(await button('Underline').evaluate((el) => el.matches(':focus')))

  await toggle('Magnify motion')
  const menus = page.locator('.cr-menus figure')
  for (const [index, directional] of [false, true].entries()) {
    const example = menus.nth(index)
    await example.getByRole('button', { name: 'Move to' }).press('ArrowDown')
    await example.getByRole('menuitem', { name: 'Projects' }).press('ArrowRight')
    const submenu = example.getByRole('menu', { name: 'Projects' })
    await submenu.waitFor()
    const { side, offset } = await submenu.evaluate(async (el) => {
      // Inspect the keyframe, not a timing-dependent snapshot of the moving panel.
      for (let frame = 0; frame < 10; frame++) {
        const motion = el.getAnimations().find((a) => a.transitionProperty === 'translate')
        if (motion) {
          const [x, y = 0] = motion.effect.getKeyframes()[0].translate.split(' ').map(parseFloat)
          return { side: el.dataset.side, offset: [x, y] }
        }
        await new Promise(requestAnimationFrame)
      }
      throw new Error('Missing submenu entry transition')
    })
    assert.ok(['left', 'right'].includes(side))
    assert.deepEqual(offset, directional ? [side === 'left' ? 12 : -12, 0] : [0, -12])
    await example.getByRole('menuitem', { name: 'Studio' }).press('Enter')
    await example.getByRole('menu').first().waitFor({ state: 'hidden' })
    assert.equal(await example.getByRole('status').textContent(), 'Coast.jpg · Studio')
  }
  await toggle('Magnify motion')

  const pair = page.locator('.cr-reversal')
  const spring = pair.getByRole('switch', { name: 'Spring', exact: true })
  const reference = pair.getByRole('switch', { name: 'CSS transition' })
  await page.getByRole('button', { name: 'Play reversal' }).click()
  await page.waitForFunction(() => {
    const line = document.querySelector('.cr-reversal svg:last-child polyline')
    return line.points.length > 2 && line.points[line.points.length - 1].x >= 195
  })
  for (const control of [reference, spring]) assert.equal(await control.isChecked(), false)
  const plots = await pair.locator('polyline').evaluateAll((lines) =>
    lines.map((line) => ({
      points: line.points.length,
      min: Math.min(...Array.from(line.points, (p) => p.y)),
      turn: line.previousElementSibling.x1.baseVal.value,
    })),
  )
  assert.ok(plots.every((plot) => plot.points > 2 && plot.min < 54 && plot.turn > 4))
  await spring.press('Space')
  assert.ok(await reference.isChecked())
  await reference.click()
  assert.equal(await spring.isChecked(), false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('.cr-reversal input')).every(
      (el) => !el.style.getPropertyValue('--switch-progress'),
    ),
  )
  await spring.press('Space')
  assert.equal(
    await spring.evaluate((el) => parseFloat(getComputedStyle(el, '::before').translate)),
    13,
  )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
}

export async function checkControlSurfaces(page) {
  const form = page.getByRole('form', { name: 'Email digest' })
  const input = form.getByLabel('Send to')
  const frequency = form.getByLabel('Frequency')
  const replies = form.getByLabel('Include replies')
  const save = form.getByRole('button', { name: 'Save changes' })
  const reset = form.getByRole('button', { name: 'Reset' })
  const geometry = () =>
    form
      .locator('input, select, button')
      .evaluateAll((nodes) =>
        nodes.map((el) => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]),
      )
  const before = await geometry()
  const radii = (preset) =>
    form.evaluate((node, value) => {
      node.dataset.radius = value
      const sizes = Array.from(node.querySelectorAll('input[type=email], select, button'), (el) =>
        parseFloat(getComputedStyle(el).borderTopLeftRadius),
      )
      delete node.dataset.radius
      return sizes
    }, preset)
  assert.deepEqual(await radii('default'), [8, 999, 999, 999])
  assert.deepEqual(await radii('sharp'), [2, 2, 2, 2])
  assert.deepEqual(await radii('round'), [20, 999, 999, 999])
  assert.deepEqual(await geometry(), before)
  const saveColors = () =>
    save.evaluate((el) => {
      const style = getComputedStyle(el)
      return [style.color, getComputedStyle(el, '::after').backgroundColor]
    })
  const disabled = await saveColors()
  assert.ok(await save.isDisabled())
  await replies.press('Space')
  assert.ok(await save.isEnabled())
  assert.notDeepEqual(await saveColors(), disabled)
  assert.deepEqual(await geometry(), before)
  await page.getByRole('switch', { name: 'Tactile material' }).click()
  assert.deepEqual(await geometry(), before)
  await frequency.selectOption({ label: 'Daily' })
  await input.fill('mai')
  await save.click()
  assert.ok(await input.evaluate((el) => el.matches(':focus:invalid')))
  assert.equal(await input.getAttribute('aria-invalid'), 'true')
  await input.fill('mai@example.org')
  await input.press('Enter')
  await form.getByText('Saved', { exact: true }).waitFor()
  assert.deepEqual(await saveColors(), disabled)
  assert.ok(await save.isDisabled())
  await replies.click()
  await frequency.selectOption({ label: 'Monthly' })
  await reset.click()
  assert.equal(await frequency.inputValue(), 'Daily')
  assert.equal(await replies.isChecked(), false)
  assert.ok(await save.isDisabled())
  await page.getByRole('switch', { name: 'Tactile material' }).click()
}

async function checkResponsive(page) {
  const study = page.locator('[aria-labelledby="cr-responsive"]')
  const slider = study.getByRole('slider', { name: 'Card width' })
  const save = study.getByRole('button', { name: 'Save print' })
  const palette = study.getByRole('tab', { name: 'Palette' })
  await save.click()
  await palette.click()
  await slider.press('End')
  await study.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  const box = await study.locator('.cr-grip').boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 215, y, { steps: 8 })
  await page.mouse.up()
  await page.waitForFunction(() => document.querySelector('.cr-sheet').offsetWidth <= 220)
  assert.equal(await save.locator('span').isVisible(), false)
  assert.equal(await palette.getAttribute('aria-selected'), 'true')
  assert.equal(await save.getAttribute('aria-pressed'), 'true')
  await slider.press('Home')
  assert.equal(await slider.inputValue(), '180')
  const print = study.getByRole('button', { name: 'Enlarge Coastal light' })
  await print.click()
  await page.getByRole('dialog', { name: 'Coastal light' }).waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog', { name: 'Coastal light' }).waitFor({ state: 'detached' })
  await slider.press('End')
  assert.ok(await save.locator('span').isVisible())
}

async function checkButtonColors(page) {
  const accent = page.getByRole('combobox', { name: 'Button accent' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const value of ['blue', 'jade', 'ember', 'ink']) {
    await accent.selectOption(value)
    for (const scheme of ['light', 'dark']) {
      const button = page.getByRole('button', { name: 'Favorite in ' + scheme + ' mode' })
      await button.scrollIntoViewIfNeeded()
      const paint = () => button.evaluate((el) => getComputedStyle(el, '::after').backgroundColor)
      const fills = await button
        .locator('..')
        .locator('.cr-fills i')
        .evaluateAll((nodes) => nodes.map((el) => getComputedStyle(el).backgroundColor))
      assert.equal(new Set(fills).size, 3)
      await page.mouse.move(2, 2)
      assert.equal(await paint(), fills[0])
      await button.hover()
      assert.equal(await paint(), fills[1])
      const star = button.locator('svg')
      const before = await star.boundingBox()
      await page.mouse.down()
      assert.equal(await paint(), fills[2])
      assert.deepEqual(await star.boundingBox(), before)
      await page.mouse.up()
      assert.equal(await button.getAttribute('aria-pressed'), scheme === 'light' ? 'true' : 'false')
    }
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
}
