import assert from 'node:assert/strict'

// Enter and leave the demo at rest, at normal speed and the original viewport.
export async function checkMotion(page) {
  const viewport = page.viewportSize()
  const play = page.getByRole('button', { name: 'Run motion' })
  const slow = page.getByRole('switch', { name: 'Slow motion' })
  const tracks = page.locator('.mt-track')
  const samples = page.getByRole('group', { name: 'Component feedback' })
  const star = samples.getByRole('button', { name: 'Star' })
  const check = samples.getByRole('checkbox')
  const sync = samples.getByRole('switch')
  const durations = () =>
    sync.evaluate((el) =>
      getComputedStyle(el, '::before')
        .transitionDuration.split(',')
        .map((v) => parseFloat(v) * (v.endsWith('ms') ? 1 : 1000)),
    )
  const checkBounds = async () => {
    const geometry = await tracks.evaluateAll((rails) => ({
      overflow: document.body.scrollWidth - document.body.clientWidth,
      outside: rails.flatMap((rail, i) => {
        const bounds = rail.getBoundingClientRect()
        const dot = rail.firstElementChild.getBoundingClientRect()
        return dot.left < bounds.left - 1 || dot.right > bounds.right + 1 ? [i] : []
      }),
    }))
    assert.deepEqual(geometry, { overflow: 0, outside: [] }, JSON.stringify(page.viewportSize()))
  }
  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await tracks.count(), 13)
  await slow.click()
  assert.deepEqual(await durations(), [1000, 600])
  await play.click()
  assert.equal(await star.getAttribute('aria-pressed'), 'true')
  assert.ok(await check.isChecked())
  assert.ok(await sync.isChecked())
  await page.waitForFunction(() => {
    const spring = document.querySelector('[data-spring] i')
    const progress = Number(getComputedStyle(spring).getPropertyValue('--mt-progress'))
    return progress > 0 && progress < 1
  })
  await checkBounds()
  // Inspect within a single frame. Neither changing speed nor reversing can
  // remount a spring or jump it straight to the target.
  const continuous = await page.evaluate(async () => {
    const spring = document.querySelector('[data-spring] i')
    const toggle = document.querySelector('.mt-tools [role=switch]')
    const run = document.querySelector('.mt-tools button')
    const position = () => spring.getBoundingClientRect().left
    const start = position()
    for (const control of [toggle, run, run, toggle]) {
      control.click()
      await Promise.resolve()
      if (!spring.isConnected || Math.abs(position() - start) > 1) return false
    }
    return true
  })
  assert.ok(continuous, 'Spring lost its position on interruption')
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('.mt-track i[data-end]')).every(
      (dot) => !dot.getAnimations().length,
    ),
  )
  for (const width of [390, 320, 768, 1000, 1340]) {
    await page.setViewportSize({ width, height: 844 })
    await checkBounds()
  }
  await play.click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('.mt-track i')).every(
      (dot) =>
        !dot.getAnimations().length &&
        Number(getComputedStyle(dot).getPropertyValue('--mt-progress')) === 0,
    ),
  )
  assert.ok((await durations()).every((ms) => ms === 0))
  assert.equal(await sync.isChecked(), false)
  await sync.press('Space')
  assert.ok(await sync.isChecked())
  assert.equal(await check.isChecked(), false)
  await sync.press('Space')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await slow.click()
  await page.setViewportSize(viewport)
}

export async function checkProgressDirection(page) {
  const aligned = await page.getByRole('progressbar').evaluate(async (track) => {
    const direction = track.getAttribute('dir')
    track.dir = 'rtl'
    try {
      const fill = track.firstElementChild
      await Promise.allSettled(fill.getAnimations().map((animation) => animation.finished))
      const bar = track.getBoundingClientRect()
      const ink = fill.getBoundingClientRect()
      const ratio = Number(track.ariaValueNow) / Number(track.ariaValueMax)
      return (
        ratio > 0 &&
        ratio < 1 &&
        ink.right >= bar.right - 1 &&
        Math.abs(bar.right - ink.left - bar.width * ratio) < 1
      )
    } finally {
      if (direction === null) track.removeAttribute('dir')
      else track.dir = direction
    }
  })
  assert.ok(aligned, 'RTL progress should fill from the right')
}

export async function checkDrawerDirection(page) {
  const root = page.locator('html')
  const direction = await root.getAttribute('dir')
  const drawer = page.getByRole('dialog', { name: 'Assignment' })
  try {
    await root.evaluate((node) => {
      node.dir = 'rtl'
    })
    await page.getByRole('button', { name: 'Open drawer' }).click()
    const startsLeft = await drawer.evaluate((panel) => {
      const transform = getComputedStyle(panel).transform
      return transform !== 'none' && new DOMMatrix(transform).m41 < 0
    })
    assert.ok(startsLeft, 'RTL drawer should enter from the left')
    await page.keyboard.press('Escape')
    await drawer.waitFor({ state: 'detached' })
  } finally {
    await root.evaluate((node, value) => {
      if (value === null) node.removeAttribute('dir')
      else node.dir = value
    }, direction)
  }
}
