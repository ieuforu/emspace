import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, feedback, field, type UIProps } from './base'
import { height } from './tokens.stylex'

const styles = stylex.create({
  // A single row matches Input. Additional rows each add one full line box.
  multiline: {
    resize: 'vertical',
    '--row-inset': `max(0px, ${height.md} - 1lh)`,
    paddingBlock: 'calc(var(--row-inset) / 2)',
  },
  // Native sizing responds to edits, resets, font changes and wrapping without measuring the DOM.
  grow: (rows: number, maxRows: number) => ({
    fieldSizing: 'content',
    minHeight: 'calc(' + rows + 'lh + var(--row-inset))',
    maxHeight: 'calc(' + maxRows + 'lh + var(--row-inset))',
    resize: 'none',
    overflowY: 'auto',
  }),
})

export type TextareaProps = Omit<UIProps<'textarea'>, 'children'> & {
  autoResize?: boolean
  maxRows?: number
}

export function Textarea(props: TextareaProps) {
  const rest = omit(props, 'rows', 'xstyle', 'autoResize', 'maxRows')
  const rows = () => Math.max(1, Math.floor(Number(props.rows)) || 4)
  return (
    <textarea
      {...rest}
      rows={props.rows ?? 4}
      {...stylex.attrs(
        control.base,
        feedback.paint,
        field.sizing,
        field.base,
        styles.multiline,
        props.autoResize && styles.grow(rows(), Math.max(rows(), Math.floor(props.maxRows ?? 10))),
        props.xstyle,
      )}
    />
  )
}
