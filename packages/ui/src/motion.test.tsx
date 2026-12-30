import { Switch } from './Switch'
import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { createSpring, springStep } from './spring'
import { exitOverlay } from './overlay'

test.each([18, 40, 60, 1_000_000])(
  'Spring trajectory at damping %i is frame-rate independent',
  (damping) => {
    const whole = springStep(-1, 2.5, 0.1, damping)
    let split = { displacement: -1, velocity: 2.5 }
    for (let i = 0; i < 12; i++) {
      split = springStep(split.displacement, split.velocity, 1 / 120, damping)
    }
    expect(split.displacement).toBeCloseTo(whole.displacement, 9)
    expect(split.velocity).toBeCloseTo(whole.velocity, 9)
  },
)

test('A new playback rate preserves spring displacement and velocity', () => {
  let frame: FrameRequestCallback | undefined
  const clock = vi.spyOn(performance, 'now').mockReturnValue(0)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frame = callback
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {
    frame = undefined
  })
  try {
    const [goal, setGoal] = createSignal(0)
    const [rate, setRate] = createSignal(1)
    const { getByRole, unmount } = render(() => {
      const position = createSpring(goal, { playbackRate: rate })
      return <output>{position()}</output>
    })
    const position = () => Number(getByRole('status').textContent)
    setGoal(1)
    flush()
    clock.mockReturnValue(32)
    frame?.(32)
    flush()
    const before = position()
    expect(before).toBeGreaterThan(0)
    setRate(0.2)
    flush()
    expect(position()).toBe(before)
    frame?.(72)
    flush()
    expect(position()).toBeCloseTo(1 + springStep(-1, 0, 0.04, 32).displacement, 9)
    unmount()
    expect(frame).toBeUndefined()
  } finally {
    clock.mockRestore()
    vi.unstubAllGlobals()
  }
})

test('An exit waits for translation after fading, ignoring unrelated transitions', async () => {
  const panel = document.createElement('div')
  const hide = vi.fn()
  const slide = Promise.withResolvers<void>()
  Object.defineProperty(panel, 'getAnimations', {
    value: () => [
      { transitionProperty: 'opacity', finished: Promise.resolve() },
      { transitionProperty: 'transform', finished: slide.promise },
      { transitionProperty: 'color', finished: new Promise(() => {}) },
    ],
  })
  exitOverlay(panel, hide)
  await new Promise((resolve) => setTimeout(resolve, 0))
  expect(hide).not.toHaveBeenCalled()
  slide.resolve()
  await vi.waitFor(() => expect(hide).toHaveBeenCalledOnce())
})

test('A Switch keeps moving briefly after reversal while the native value changes immediately', () => {
  let frame: FrameRequestCallback | undefined
  const clock = vi.spyOn(performance, 'now').mockReturnValue(0)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frame = callback
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {
    frame = undefined
  })
  const track = vi.fn()
  try {
    const { container, unmount } = render(() => (
      <form>
        <Switch name="sync" ref={track} aria-label="Sync" />
      </form>
    ))
    const el = container.querySelector('input')!
    expect(track).toHaveBeenCalledWith(el)
    vi.stubGlobal('getComputedStyle', () => ({ transitionDuration: '0.2s, 0.12s' }))
    const position = () => Number(el.style.getPropertyValue('--switch-progress'))
    el.click()
    expect(new FormData(el.form!).has('sync')).toBe(true)
    frame?.(32)
    const before = position()
    expect(before).toBeGreaterThan(0)
    expect(before).toBeLessThan(1)
    el.click()
    expect(new FormData(el.form!).has('sync')).toBe(false)
    expect(position()).toBe(before)
    frame?.(40)
    expect(position()).toBeGreaterThan(before)
    frame?.(104)
    expect(position()).toBeLessThan(before)
    for (let i = 1; i <= 10; i++) frame?.(104 + i * 64)
    expect(el.style.getPropertyValue('--switch-progress')).toBe('')
    el.click()
    el.form!.reset()
    expect(el.checked).toBe(false)
    frame?.(120)
    expect(el.style.getPropertyValue('--switch-progress')).toBe('')
    el.click()
    expect(frame).toBeDefined()
    unmount()
    expect(frame).toBeUndefined()
  } finally {
    clock.mockRestore()
    vi.unstubAllGlobals()
  }
})
