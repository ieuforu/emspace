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
