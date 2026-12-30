import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, type UIProps } from './base'
import { Spinner } from './Spinner'
import { color, shadow, motion, radius } from './tokens.stylex'

const styles = stylex.create({
  action: {
    position: 'relative',
    isolation: 'isolate',
    maxWidth: '100%',
    borderRadius: 'var(--ui-action-radius)',
    backgroundColor: 'transparent',
    '--ui-pressed-scale': `calc(1 - (1 - ${motion.scale}) * var(--ui-press-factor, 1))`,
    // The label, focus outline and hit area stay still. Button rows use ::before for the gap.
    '::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      zIndex: -1,
      pointerEvents: 'none',
      borderRadius: 'inherit',
      backgroundColor: 'var(--ui-button-fill)',
      boxShadow: 'var(--ui-button-shadow, none)',
      transitionProperty: 'transform, box-shadow, background-color',
      transitionTimingFunction: `${motion.spring}, ${motion.ease}, ${motion.ease}`,
      transitionDuration: `${motion.move}, ${motion.feedback}, ${motion.feedback}`,
    },
    ':not(:disabled,[aria-disabled="true"]):active::after': {
      transform: 'scale(var(--ui-pressed-scale))',
      transitionDuration: motion.press,
      transitionTimingFunction: motion.ease,
    },
  },
  block: { width: '100%' },
  pill: { borderRadius: radius.full },
  rounded: { borderRadius: radius.sm },
  start: { marginInlineStart: 'calc(-1 * var(--ui-button-gutter))' },
  end: { marginInlineEnd: 'calc(-1 * var(--ui-button-gutter))' },
  disabledLink: { cursor: 'not-allowed', opacity: 0.5 },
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
    '--ui-button-fill': {
      default: color.panel,
      '@media (hover: hover)': {
        ':not(:disabled,[aria-disabled="true"]):hover:not(:active)': color.surface,
      },
      ':not(:disabled,[aria-disabled="true"]):active': 'var(--ui-button-secondary-active)',
    },
    color: color.text,
    '::after': { backdropFilter: 'var(--ui-blur)' },
    '--ui-button-shadow': {
      default: 'inset 0 0 0 1px ' + color.stroke + ', ' + shadow.bevel + ', ' + shadow.rest,
      ':not(:disabled,[aria-disabled="true"]):active':
        'inset 0 0 0 1px ' + color.stroke + ', ' + shadow.well,
    },
  },
  selected: {
    // Keep the selection visible throughout hover and press.
    '--ui-button-fill': {
      default: color.tint,
      '@media (hover: hover)': {
        ':not(:disabled,[aria-disabled="true"]):hover:not(:active)':
          'color-mix(in oklab, var(--ui-accent) 6%, var(--ui-tint))',
      },
      ':not(:disabled,[aria-disabled="true"]):active':
        'color-mix(in oklab, var(--ui-accent) 10%, var(--ui-tint))',
    },
    color: {
      default: color.accent,
      '@media (hover: hover)': {
        ':not(:disabled,[aria-disabled="true"]):hover:not(:active)': color.hover,
      },
      ':not(:disabled,[aria-disabled="true"]):active': color.active,
    },
    '--ui-button-shadow': 'inset 0 0 0 1px ' + color.stroke + ', ' + shadow.well,
  },
  pressedContrast: {
    '@media (forced-colors: active)': {
      forcedColorAdjust: 'none',
      '--ui-button-fill': 'Highlight',
      color: 'HighlightText',
      borderColor: 'Highlight',
      '--ui-button-shadow': 'none',
    },
  },
  outline: {
    '--ui-button-shadow': {
      default: 'inset 0 0 0 1px ' + color.stroke,
      '@media (hover: hover)': {
        ':not(:disabled,[aria-disabled="true"]):hover': 'inset 0 0 0 1px var(--ui-stroke-hover)',
      },
      ':not(:disabled,[aria-disabled="true"]):active': 'inset 0 0 0 1px var(--ui-stroke-hover)',
    },
  },
  ghost: {
    '--ui-button-fill': {
      default: 'transparent',
      // A translucent hover remains visible on inset surfaces, too.
      '@media (hover: hover)': {
        ':not(:disabled,[aria-disabled="true"]):hover:not(:active)': 'var(--ui-button-ghost-hover)',
      },
      ':not(:disabled,[aria-disabled="true"]):active': 'var(--ui-button-ghost-active)',
    },
    color: color.text,
  },
})

const tones = {
  primary: control.primary,
  secondary: styles.secondary,
  ghost: styles.ghost,
  outline: [styles.ghost, styles.outline],
}

type ButtonAppearance = {
  tone?: keyof typeof tones
  size?: 'sm' | 'md' | 'lg'
  /** Inherit the theme radius when omitted. */
  pill?: boolean
  block?: boolean
  /** Align the content edge to nearby text. Requires space in the outer gutter. */
  opticallyAlign?: 'start' | 'end'
}

export type ButtonProps = UIProps<'button'> &
  ButtonAppearance & {
    /** Keep the label in the layout and prevent repeated activation while an action is pending. */
    loading?: boolean
  }

export type ButtonLinkProps = Omit<UIProps<'a'>, 'href'> &
  ButtonAppearance & {
    href: string
    /** Open in a new tab unless target is set explicitly. */
    external?: boolean
    disabled?: boolean
  }

function appearance(pill?: boolean, block?: boolean, align?: ButtonAppearance['opticallyAlign']) {
  return [
    pill === true && styles.pill,
    pill === false && styles.rounded,
    block && styles.block,
    !block && align && styles[align],
  ]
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
    styles.action,
    tones[tone],
    pressed && tone !== 'primary' && styles.selected,
    pressed && styles.pressedContrast,
    size === 'sm' && control.sm,
    size === 'lg' && control.lg,
    xstyle,
  )
}

// Preserve native activation and Solid's bound handler form while enabled.
// Loading buttons retain focus, so guard submission here rather than disabling the control.
function activate<T extends HTMLElement, E extends MouseEvent>(
  event: Parameters<JSX.EventHandler<T, E>>[0],
  blocked: boolean | undefined,
  handler: JSX.EventHandlerUnion<T, E> | undefined,
) {
  if (blocked) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  if (typeof handler === 'function') handler(event)
  else if (handler) handler[0](handler[1], event)
}

export function Button(props: ButtonProps) {
  const rest = omit(
    props,
    'tone',
    'size',
    'pill',
    'block',
    'opticallyAlign',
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
      data-ui-button=""
      type={props.type ?? 'button'}
      aria-busy={props.loading ? 'true' : props['aria-busy']}
      aria-disabled={props.loading ? 'true' : props['aria-disabled']}
      onClick={(event) => activate(event, props.loading, props.onClick)}
      {...buttonAttrs(
        props.tone ?? 'primary',
        props.size,
        [
          appearance(props.pill, props.block, props.opticallyAlign),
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
          <span
            data-ui-button-label=""
            {...stylex.attrs(styles.content, styles.fade, props.loading && styles.hidden)}
          >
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

function linkRel(target: ButtonLinkProps['target'], rel: ButtonLinkProps['rel']) {
  if (!target || target.toLowerCase() !== '_blank') return rel
  const tokens = (rel || '')
    .split(/\s+/)
    .filter((token) => token && !/^(opener|noopener|noreferrer)$/i.test(token))
  return [...tokens, 'noopener', 'noreferrer'].join(' ')
}

export function ButtonLink(props: ButtonLinkProps) {
  const rest = omit(
    props,
    'tone',
    'size',
    'pill',
    'block',
    'opticallyAlign',
    'xstyle',
    'children',
    'href',
    'target',
    'rel',
    'external',
    'disabled',
    'aria-disabled',
    'role',
    'tabindex',
    'onClick',
    'onAuxClick',
  )
  const target = () => props.target ?? (props.external ? '_blank' : undefined)
  return (
    <a
      {...rest}
      data-ui-button=""
      data-disabled={props.disabled ? '' : undefined}
      href={props.disabled ? undefined : props.href}
      target={props.disabled ? undefined : target()}
      rel={props.disabled ? undefined : linkRel(target(), props.rel)}
      tabindex={props.disabled ? undefined : props.tabindex}
      role={props.disabled ? 'link' : props.role}
      aria-disabled={props.disabled ? 'true' : props['aria-disabled']}
      onClick={(event) => activate(event, props.disabled, props.onClick)}
      onAuxClick={(event) => activate(event, props.disabled, props.onAuxClick)}
      {...buttonAttrs(props.tone ?? 'primary', props.size, [
        appearance(props.pill, props.block, props.opticallyAlign),
        props.disabled && styles.disabledLink,
        props.xstyle,
      ])}
    >
      {props.children}
    </a>
  )
}
