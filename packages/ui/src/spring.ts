import { createEffect, createSignal } from 'solid-js'

export type SpringOptions = {
  stiffness?: number
  damping?: number
  mass?: number
  precision?: number
  /** A reactive time scale. Changing it preserves position and velocity. */
  playbackRate?: () => number
}

// Solve m·x″ + c·x′ + k·x = 0 for the displacement from the goal.
// The same solution drives the preview curves and the live spring at any refresh rate.
export function springStep(
  x: number,
  v: number,
  dt: number,
  damping: number,
  stiffness = 400,
  mass = 1,
) {
  const drag = damping / (2 * mass)
  const frequency = stiffness / mass
  const delta = drag * drag - frequency
  const w = Math.sqrt(Math.abs(delta))
  let cosine: number
  let sine: number
  if (delta > 0) {
    // Avoid exp(-drag*t) * cosh(w*t), which overflows for strong damping.
    const slow = Math.exp((-frequency * dt) / (drag + w))
    const fast = Math.exp(-(drag + w) * dt)
    cosine = (slow + fast) / 2
    sine = (slow - fast) / (2 * w)
  } else {
    const decay = Math.exp(-drag * dt)
    cosine = decay * Math.cos(w * dt)
    sine = decay * (w === 0 ? dt : Math.sin(w * dt) / w)
  }
  return {
    displacement: x * cosine + (v + drag * x) * sine,
    velocity: v * cosine - (drag * v + frequency * x) * sine,
  }
}

export function createSpring(target: () => number, options: SpringOptions = {}): () => number {
  const { stiffness = 400, damping = 32, mass = 1, precision = 0.001 } = options
  if (![stiffness, damping, mass, precision].every((n) => Number.isFinite(n) && n > 0))
    throw new RangeError('Spring parameters must be finite positive numbers')
  const [sample, setSample] = createSignal<number>()
  let position: number | undefined
  let velocity = 0
  createEffect(
    () => ({ end: target(), rate: options.playbackRate?.() ?? 1 }),
    ({ end, rate }) => {
      if (!Number.isFinite(rate) || rate <= 0)
        throw new RangeError('Spring playback rate must be a finite positive number')
      const preference = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
      let frame: number | undefined
      function stop() {
        if (frame !== undefined) cancelAnimationFrame(frame)
        preference?.removeEventListener('change', change)
      }
      function settle() {
        stop()
        position = end
        velocity = 0
        setSample(end)
      }
      if (
        position === undefined ||
        !Number.isFinite(position) ||
        !Number.isFinite(end) ||
        (position === end && velocity === 0) ||
        preference?.matches ||
        typeof requestAnimationFrame !== 'function'
      ) {
        settle()
        return
      }
      let last = performance.now()
      function tick(now: number) {
        // A background-tab pause shouldn't consume the entire motion in a frame.
        const dt = (Math.min(64, Math.max(0, now - last)) * rate) / 1000
        last = now
        const next = springStep((position ?? end) - end, velocity, dt, damping, stiffness, mass)
        if (Math.abs(next.displacement) < precision && Math.abs(next.velocity) < precision * 10) {
          settle()
          return
        }
        position = end + next.displacement
        velocity = next.velocity
        setSample(position)
        frame = requestAnimationFrame(tick)
      }
      function change(event: MediaQueryListEvent) {
        if (event.matches) settle()
      }
      frame = requestAnimationFrame(tick)
      preference?.addEventListener('change', change)
      return stop
    },
  )
  return () => sample() ?? target()
}
