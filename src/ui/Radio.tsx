import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, choice, feedback, type ChoiceProps } from './base'

export type RadioProps = ChoiceProps

export function Radio(props: RadioProps) {
  const rest = omit(props, 'xstyle')
  return (
    <input
      {...rest}
      type="radio"
      {...stylex.attrs(
        control.focus,
        choice.base,
        choice.mark,
        choice.radio,
        feedback.press,
        props.xstyle,
      )}
    />
  )
}
