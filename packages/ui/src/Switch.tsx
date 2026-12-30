import * as stylex from '@stylexjs/stylex'
import { createEffect, omit, onSettled } from 'solid-js'
import { springStep } from './spring'
import { control, choice, feedback, type ChoiceProps } from './base'
import { shadow, color, motion, radius, space } from './tokens.stylex'

const styles = stylex.create({
  track: {
    appearance: 'none',
    display: 'inline-grid',
    boxSizing: 'border-box',
    alignItems: 'center',
    // A 2px inset and 14px travel at either pointer size.
    '--switch-shift': { default: '0.875rem', ':dir(rtl)': '-0.875rem' },
    width: { default: '2.25rem', '@media (pointer: coarse)': '2.375rem' },
    height: { default: '1.375rem', '@media (pointer: coarse)': '1.5rem' },
    padding: space.hair,
    boxShadow: shadow.well,
    borderWidth: 0,
    borderRadius: radius.full,
    backgroundColor: {
      default: color.edge,
      ':checked': color.accent,
      '@media (hover: hover)': {
        ':enabled:hover:not(:checked)': color.muted,
        ':enabled:hover:checked': color.hover,
      },
    },
    forcedColorAdjust: 'none',
    '@media (forced-colors: active)': {
      backgroundColor: { default: 'CanvasText', ':checked': 'Highlight' },
    },
    '::before': {
      content: '""',
      width: { default: '1.125rem', '@media (pointer: coarse)': '1.25rem' },
      height: { default: '1.125rem', '@media (pointer: coarse)': '1.25rem' },
      borderRadius: radius.full,
      backgroundColor: {
        default: color.raised,
        '@media (forced-colors: active)': 'Canvas',
      },
      boxShadow: shadow.thumb,
      // Keep the press stretch independent of the thumb's horizontal motion.
      transitionProperty: 'scale, background-color',
      translate: 'calc(var(--switch-shift) * var(--switch-progress, var(--switch-end, 0))) 0',
      scale: '1 1',
      transitionTimingFunction: `${motion.spring}, ${motion.ease}`,
      transitionDuration: `${motion.move}, ${motion.feedback}`,
    },
    // Stretch into the inset while held, keeping the track and hit area fixed.
    ':enabled:active::before': {
      '@media (prefers-reduced-motion: no-preference)': {
        scale: '1.1 1',
        transitionTimingFunction: motion.ease,
        transitionDuration: motion.press,
      },
    },
    ':checked::before': {
      '--switch-end': '1',
      backgroundColor: {
        default: color.onAccent,
        '@media (forced-colors: active)': 'HighlightText',
      },
    },
  },
})

export type SwitchProps = ChoiceProps

export function Switch(props: SwitchProps) {
  const rest = omit(props, 'xstyle', 'ref')
  let input!: HTMLInputElement
  let frame: number | undefined

  // The native checkbox owns the resting state, including resets and SSR.
  // A second toggle only changes the goal read by the running spring.
  function move() {
    if (frame !== undefined || typeof requestAnimationFrame !== 'function') return
    const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (reduced?.matches) return
    // Read the resolved move token once, including slow-motion overrides.
    const time = getComputedStyle(input, '::before').transitionDuration.split(',')[0]
    const duration = parseFloat(time) * (time.endsWith('ms') ? 1 : 1000)
    if (!(duration > 0)) return
    let position = Number(!input.checked)
    let velocity = 0
    let last = performance.now()
    function tick(now: number) {
      const end = Number(input.checked)
      // The balanced spring travels to within 1% of its goal in 320 ms.
      const dt = (Math.min(64, Math.max(0, now - last)) / duration) * 0.32
      last = now
      const next = springStep(position - end, velocity, dt, 32)
      if (
        (Math.abs(next.displacement) < 0.001 && Math.abs(next.velocity) < 0.01) ||
        reduced?.matches
      ) {
        input.style.removeProperty('--switch-progress')
        frame = undefined
        return
      }
      velocity = next.velocity
      position = end + next.displacement
      input.style.setProperty('--switch-progress', String(position))
      frame = requestAnimationFrame(tick)
    }
    input.style.setProperty('--switch-progress', String(position))
    frame = requestAnimationFrame(tick)
  }
  function bind(node: HTMLInputElement) {
    input = node
  }
  onSettled(() => {
    input.addEventListener('input', move)
    return () => {
      input.removeEventListener('input', move)
      if (frame !== undefined) cancelAnimationFrame(frame)
    }
  })
  createEffect(
    () => props.checked,
    (checked, previous) => {
      if (previous !== undefined && checked !== previous) move()
    },
  )
  return (
    <input
      {...rest}
      ref={[bind, props.ref]}
      type="checkbox"
      role="switch"
      {...stylex.attrs(control.focus, choice.base, feedback.paint, styles.track, props.xstyle)}
    />
  )
}
