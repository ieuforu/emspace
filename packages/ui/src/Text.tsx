import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { feedback, typography, type UIProps } from './base'
import { color, font } from './tokens.stylex'
import type { TypeRole } from './tokens'

const styles = stylex.create({
  normal: { color: color.text },
  muted: { color: color.muted },
  danger: { color: color.danger },
  strong: { fontWeight: font.bold },
  tabular: { fontVariantNumeric: 'lining-nums tabular-nums', letterSpacing: 'normal' },
  proportional: { fontVariantNumeric: 'proportional-nums' },
})
const sizes = { sm: typography.secondary, md: typography.body, lg: typography['heading-sm'] }

export type TextProps = UIProps<'span'> & {
  size?: 'sm' | 'md' | 'lg'
  variant?: TypeRole | 'code' | 'label'
  tone?: 'normal' | 'muted' | 'danger'
  strong?: boolean
  /** Prefer equal-width lining figures for values that update or line up in columns. */
  numeric?: 'tabular' | 'proportional'
}
export function Text(props: TextProps) {
  const rest = omit(props, 'size', 'tone', 'variant', 'strong', 'numeric', 'xstyle', 'children')
  return (
    <span
      {...rest}
      data-ui-text={props.variant === 'code' ? 'code' : ''}
      {...stylex.attrs(
        props.variant ? typography[props.variant] : sizes[props.size ?? 'md'],
        feedback.paint,
        styles[props.tone ?? 'normal'],
        props.strong && styles.strong,
        props.numeric && styles[props.numeric],
        props.xstyle,
      )}
    >
      {props.children}
    </span>
  )
}
