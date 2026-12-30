import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { feedback, type UIProps } from './base'
import { color, radius, shadow, space } from './tokens.stylex'

const styles = stylex.create({
  base: {
    minWidth: 0,
    overflowWrap: 'anywhere',
    boxSizing: 'border-box',
    color: color.text,
    borderRadius: 'var(--ui-card-radius)',
    '--ui-card-radius': radius.md,
    '--ui-card-inset': '0px',
  },
  inset: { backgroundColor: color.surface },
  raised: {
    backgroundColor: color.panel,
    backdropFilter: 'var(--ui-blur)',
    '--ui-card-radius': radius.lg,
    boxShadow: shadow.rest,
    // Paint above edge-to-edge content such as table headers.
    outlineStyle: 'solid',
    outlineColor: color.line,
    outlineWidth: 1,
    outlineOffset: -1,
  },
  pad: {
    // A nested Table uses the same inset to compute its inner corner radius.
    '--ui-card-inset': { default: space.lg, '@container (max-width: 20rem)': space.md },
    padding: 'var(--ui-card-inset)',
  },
})

export type CardProps = UIProps<'div'> & { tone?: 'inset' | 'raised'; pad?: boolean }

export function Card(props: CardProps) {
  const rest = omit(props, 'tone', 'pad', 'xstyle', 'children')
  return (
    <div
      {...rest}
      {...stylex.attrs(
        styles.base,
        feedback.paint,
        styles[props.tone ?? 'inset'],
        props.pad && styles.pad,
        props.xstyle,
      )}
    >
      {props.children}
    </div>
  )
}
