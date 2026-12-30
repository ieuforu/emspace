import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { feedback, type UIProps } from './base'
import { color, font, radius, space } from './tokens.stylex'

const styles = stylex.create({
  base: {
    display: 'inline-flex',
    boxSizing: 'border-box',
    minWidth: 0,
    maxWidth: '100%',
    alignItems: 'center',
    gap: space.xs,
    '--badge-inset': 'var(--ui-badge-padding, var(--badge-gutter))',
    paddingInline: 'var(--badge-inset)',
    paddingBlock: space.hair,
    fontFamily: font.family,
    overflowWrap: 'anywhere',
    verticalAlign: 'middle',
    fontWeight: font.medium,
    borderRadius: radius.xs,
    color: 'var(--badge-ink)',
    '@media (forced-colors: active)': { outline: '1px solid CanvasText' },
  },
  sm: {
    '--badge-gutter': space.icon,
    '--badge-icon-size': '0.75rem',
    fontSize: font.micro,
    lineHeight: '0.875rem',
    paddingBlock: '0.0625rem',
  },
  md: {
    '--badge-gutter': space.sm,
    '--badge-icon-size': '0.875rem',
    fontSize: font.xs,
    lineHeight: '1rem',
  },
  lg: {
    '--badge-gutter': '0.625rem',
    '--badge-icon-size': '1rem',
    fontSize: font.sm,
    lineHeight: '1.25rem',
  },
  pill: {
    borderRadius: radius.full,
    '--badge-inset': `calc(var(--ui-badge-padding, var(--badge-gutter)) + ${space.hair})`,
  },
  dot: {
    width: space.icon,
    height: space.icon,
    borderRadius: radius.full,
    flexShrink: 0,
    backgroundColor: 'currentColor',
  },
  textAligned: { marginInlineStart: 'calc(-1 * var(--badge-inset))' },
  neutral: { '--badge-ink': color.muted, backgroundColor: color.surface },
  accent: { '--badge-ink': color.accent, backgroundColor: color.tint },
  success: { '--badge-ink': color.success, backgroundColor: color.successTint },
  info: { '--badge-ink': color.info, backgroundColor: color.infoTint },
  warning: { '--badge-ink': color.warning, backgroundColor: color.warningTint },
  danger: { '--badge-ink': color.danger, backgroundColor: color.dangerTint },
  solid: { backgroundColor: 'var(--badge-ink)', color: color.page },
  outline: {
    backgroundColor: 'transparent',
    boxShadow: 'inset 0 0 0 1px color-mix(in oklab, currentColor 25%, transparent)',
  },
})

export type BadgeProps = UIProps<'span'> & {
  /** At the start of a column, let the background extend into the gutter. */
  align?: 'box' | 'text'
  tone?: 'neutral' | 'accent' | 'success' | 'danger' | 'warning' | 'info'
  variant?: 'soft' | 'outline' | 'solid'
  size?: 'sm' | 'md' | 'lg'
  pill?: boolean
  dot?: boolean
}

export function Badge(props: BadgeProps) {
  const rest = omit(props, 'tone', 'align', 'size', 'variant', 'pill', 'dot', 'xstyle', 'children')
  return (
    <span
      {...rest}
      data-ui-badge=""
      {...stylex.attrs(
        styles.base,
        feedback.paint,
        styles[props.size ?? 'md'],
        styles[props.tone ?? 'neutral'],
        props.variant === 'outline' && styles.outline,
        props.variant === 'solid' && styles.solid,
        props.pill && styles.pill,
        props.align === 'text' && styles.textAligned,
        props.xstyle,
      )}
    >
      {props.dot && <span aria-hidden="true" {...stylex.attrs(styles.dot)} />}
      {props.children}
    </span>
  )
}
