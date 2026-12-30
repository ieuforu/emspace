import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, type UIProps } from './base'
import { color, height, radius, motion } from './tokens.stylex'

const styles = stylex.create({
  range: {
    display: 'block',
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    height: {
      default: height.md,
      '@media (pointer: coarse)': 'max(2.75rem, var(--ui-control-height))',
    },
    margin: 0,
    touchAction: 'pan-y',
    accentColor: {
      default: color.accent,
      '@media (hover: hover)': { ':enabled:hover': color.hover },
    },
    cursor: { default: 'pointer', ':enabled:active': 'grabbing', ':disabled': 'not-allowed' },
    opacity: { ':disabled': 0.55 },
    borderRadius: radius.sm,
    outlineOffset: 2,
    transitionProperty: 'accent-color, opacity',
    transitionDuration: motion.feedback,
    // Scale the native thumb only. Its travel, hit area and values stay native.
    '@media (prefers-reduced-motion: no-preference)': {
      '::-webkit-slider-thumb': {
        transitionProperty: 'scale',
        transitionDuration: motion.move,
        transitionTimingFunction: motion.spring,
      },
      ':enabled:active::-webkit-slider-thumb': {
        scale: '1.16',
        transitionDuration: motion.press,
        transitionTimingFunction: motion.ease,
      },
    },
  },
})
export type SliderProps = Omit<UIProps<'input'>, 'type' | 'children' | 'value'> & { value?: number }
export function Slider(props: SliderProps) {
  const rest = omit(props, 'xstyle')
  // Let the native track follow form resets, step rounding and keyboard input.
  return (
    <input type="range" {...rest} {...stylex.attrs(control.focus, styles.range, props.xstyle)} />
  )
}
