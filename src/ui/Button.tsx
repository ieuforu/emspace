import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, feedback, type UIProps } from './base'
import { color, shadow } from './tokens.stylex'

const styles = stylex.create({
  secondary: {
    backgroundColor: {
      default: color.panel,
      '@media (hover: hover)': { ':enabled:hover': color.surface },
      ':enabled:active': color.surface,
    },
    color: color.text,
    backdropFilter: 'var(--ui-blur)',
    boxShadow: {
      default: 'inset 0 0 0 1px ' + color.stroke + ', ' + shadow.bevel + ', ' + shadow.rest,
      ':enabled:active': 'inset 0 0 0 1px ' + color.stroke + ', ' + shadow.well,
    },
  },
  selected: {
    backgroundColor: color.tint,
    color: { default: color.accent, '@media (hover: hover)': { ':enabled:hover': color.hover } },
    boxShadow: shadow.well,
  },
  pressedContrast: {
    '@media (forced-colors: active)': {
      forcedColorAdjust: 'none',
      backgroundColor: 'Highlight',
      color: 'HighlightText',
      borderColor: 'Highlight',
      boxShadow: 'none',
    },
  },
  ghost: {
    backgroundColor: {
      default: 'transparent',
      '@media (hover: hover)': { ':enabled:hover': color.surface },
      ':enabled:active': color.surface,
    },
    color: color.text,
  },
})

const tones = { primary: control.primary, secondary: styles.secondary, ghost: styles.ghost }

export type ButtonProps = UIProps<'button'> & {
  tone?: keyof typeof tones
  size?: 'sm' | 'md' | 'lg'
}

// Headless triggers own their DOM refs and events. Give them the same treatment as Button.
export function buttonAttrs(
  tone: keyof typeof tones,
  size: ButtonProps['size'],
  xstyle?: stylex.StyleXStyles,
  pressed = false,
) {
  return stylex.attrs(
    control.base,
    control.action,
    control.focus,
    feedback.press,
    tones[tone],
    pressed && tone !== 'primary' && styles.selected,
    pressed && styles.pressedContrast,
    size === 'sm' && control.sm,
    size === 'lg' && control.lg,
    xstyle,
  )
}

export function Button(props: ButtonProps) {
  const rest = omit(props, 'tone', 'size', 'type', 'xstyle', 'children')
  return (
    <button
      {...rest}
      type={props.type ?? 'button'}
      {...buttonAttrs(
        props.tone ?? 'primary',
        props.size,
        props.xstyle,
        props['aria-pressed'] === 'true',
      )}
    >
      {props.children}
    </button>
  )
}
