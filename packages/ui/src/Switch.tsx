import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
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
    backgroundColor: { default: color.edge, ':checked': color.accent },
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
      transitionProperty: 'transform, background-color',
      transform: 'translateX(var(--switch-position, 0px)) scaleX(var(--switch-stretch, 1))',
      transitionTimingFunction: `${motion.spring}, ${motion.ease}`,
      transitionDuration: `${motion.move}, ${motion.feedback}`,
    },
    // Stretch into the inset while held, keeping the track and hit area fixed.
    ':enabled:active::before': {
      '@media (prefers-reduced-motion: no-preference)': {
        '--switch-stretch': '1.1',
        transitionTimingFunction: motion.ease,
        transitionDuration: motion.press,
      },
    },
    ':checked::before': {
      '--switch-position': 'var(--switch-shift)',
      backgroundColor: {
        default: color.onAccent,
        '@media (forced-colors: active)': 'HighlightText',
      },
    },
  },
})

export type SwitchProps = ChoiceProps

export function Switch(props: SwitchProps) {
  const rest = omit(props, 'xstyle')
  return (
    <input
      {...rest}
      type="checkbox"
      role="switch"
      {...stylex.attrs(control.focus, choice.base, feedback.paint, styles.track, props.xstyle)}
    />
  )
}
