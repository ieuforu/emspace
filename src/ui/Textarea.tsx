import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, feedback, field, type UIProps } from './base'

const styles = stylex.create({
  multiline: { resize: 'vertical', lineHeight: 1.55, paddingBlock: '0.5rem' },
})

export type TextareaProps = Omit<UIProps<'textarea'>, 'children'>

export function Textarea(props: TextareaProps) {
  const rest = omit(props, 'rows', 'xstyle')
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
        props.xstyle,
      )}
    />
  )
}
