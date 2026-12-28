import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, choice, feedback, type ChoiceProps } from './base'

export type CheckboxProps = ChoiceProps

export function Checkbox(props: CheckboxProps) {
  const rest = omit(props, 'xstyle')
  return (
    <input
      {...rest}
      type="checkbox"
      {...stylex.attrs(
        control.focus,
        choice.base,
        choice.mark,
        choice.checkbox,
        feedback.press,
        props.xstyle,
      )}
    />
  )
}
