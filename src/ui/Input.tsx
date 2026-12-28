import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, feedback, field, type UIProps } from './base'

const styles = stylex.create({
  number: { fontVariantNumeric: 'lining-nums tabular-nums', letterSpacing: 'normal' },
})

export type InputProps = Omit<UIProps<'input'>, 'children' | 'type'> & {
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'
}

export function Input(props: InputProps) {
  const rest = omit(props, 'xstyle')
  return (
    <input
      {...rest}
      data-focus-ring="single"
      {...stylex.attrs(
        control.base,
        feedback.paint,
        field.sizing,
        field.base,
        props.type === 'number' && styles.number,
        props.xstyle,
      )}
    />
  )
}
