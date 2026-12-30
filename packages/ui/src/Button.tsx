import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, feedback, type UIProps } from './base'
import { Spinner } from './Spinner'
import { color, shadow, motion } from './tokens.stylex'

const styles = stylex.create({
  action: { borderRadius: 'var(--ui-action-radius)' },
  progress: { position: 'relative' },
  loading: {
    cursor: 'progress',
    '--ui-press-scale': '1',
  },
  content: {
    display: 'inline-flex',
    alignItems: 'inherit',
    justifyContent: 'inherit',
    gap: 'inherit',
    minWidth: 0,
  },
  fade: {
    transitionProperty: 'opacity',
    transitionDuration: motion.feedback,
    transitionTimingFunction: motion.ease,
  },
  hidden: { opacity: 0, pointerEvents: 'none' },
  spinner: { position: 'absolute', inset: 0, margin: 'auto', pointerEvents: 'none' },
  idle: { animationPlayState: 'paused', opacity: 0 },
  secondary: {
    backgroundColor: {
      default: color.panel,
      '@media (hover: hover)': { ':enabled:hover': color.surface },
      ':enabled:active': color.tint,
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
    boxShadow: 'inset 0 0 0 1px ' + color.stroke + ', ' + shadow.well,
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
      // A translucent hover remains visible on inset surfaces, too.
      '@media (hover: hover)': {
        ':enabled:hover': 'color-mix(in oklab, var(--ui-text) 6%, transparent)',
      },
      ':enabled:active': color.tint,
    },
    color: color.text,
  },
})

const tones = { primary: control.primary, secondary: styles.secondary, ghost: styles.ghost }

export type ButtonProps = UIProps<'button'> & {
  tone?: keyof typeof tones
  size?: 'sm' | 'md' | 'lg'
  /** Keep the label in the layout and prevent repeated activation while an action is pending. */
  loading?: boolean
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
    styles.action,
    pressed && tone !== 'primary' && styles.selected,
    pressed && styles.pressedContrast,
    size === 'sm' && control.sm,
    size === 'lg' && control.lg,
    xstyle,
  )
}

export function Button(props: ButtonProps) {
  const rest = omit(
    props,
    'tone',
    'size',
    'type',
    'xstyle',
    'children',
    'loading',
    'aria-busy',
    'aria-disabled',
    'onClick',
  )
  return (
    <button
      {...rest}
      type={props.type ?? 'button'}
      aria-busy={props.loading ? 'true' : props['aria-busy']}
      aria-disabled={props.loading ? 'true' : props['aria-disabled']}
      onClick={(event) => {
        // Keep keyboard focus during the request, including for submit buttons.
        if (props.loading) {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        const click = props.onClick
        if (typeof click === 'function') click(event)
        else if (click) click[0](click[1], event)
      }}
      {...buttonAttrs(
        props.tone ?? 'primary',
        props.size,
        [
          props.loading !== undefined && styles.progress,
          props.loading && styles.loading,
          props.xstyle,
        ],
        props['aria-pressed'] === 'true',
      )}
    >
      {props.loading === undefined ? (
        props.children
      ) : (
        <>
          <span {...stylex.attrs(styles.content, styles.fade, props.loading && styles.hidden)}>
            {props.children}
          </span>
          <Spinner
            size={props.size === 'sm' ? 16 : props.size === 'lg' ? 20 : 18}
            xstyle={[styles.spinner, styles.fade, !props.loading && styles.idle]}
          />
        </>
      )}
    </button>
  )
}
