import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { feedback, type UIProps } from './base'
import { color, font, radius, space } from './tokens.stylex'

const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xs,
    paddingInline: space.sm,
    paddingBlock: space.hair,
    fontFamily: font.family,
    fontSize: font.xs,
    overflowWrap: 'anywhere',
    verticalAlign: 'middle',
    fontWeight: font.medium,
    lineHeight: 1.33333,
    borderRadius: radius.xs,
    '@media (forced-colors: active)': { outline: '1px solid CanvasText' },
  },
  neutral: { color: color.muted, backgroundColor: color.surface },
  accent: { color: color.accent, backgroundColor: color.tint },
  success: { color: color.success, backgroundColor: color.successTint },
  info: { color: color.info, backgroundColor: color.infoTint },
  warning: { color: color.warning, backgroundColor: color.warningTint },
  danger: { color: color.danger, backgroundColor: color.dangerTint },
})

export type BadgeProps = UIProps<'span'> & {
  tone?: 'neutral' | 'accent' | 'success' | 'danger' | 'warning' | 'info'
}

export function Badge(props: BadgeProps) {
  const rest = omit(props, 'tone', 'xstyle', 'children')
  return (
    <span
      {...rest}
      {...stylex.attrs(styles.base, feedback.paint, styles[props.tone ?? 'neutral'], props.xstyle)}
    >
      {props.children}
    </span>
  )
}
