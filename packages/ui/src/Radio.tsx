import * as stylex from '@stylexjs/stylex'
import { createChoiceRef } from './pickerFocus'
import { omit } from 'solid-js'
import { control, choice, feedback, type ChoiceProps } from './base'
import { color } from './tokens.stylex'

const styles = stylex.create({
  interaction: {
    '@media (forced-colors: none)': {
      ':enabled:active:not(:checked)': { backgroundColor: color.surface },
      ':enabled:active:checked': { backgroundColor: color.active },
      ':is([aria-invalid="true"])': { borderColor: color.danger },
    },
  },
})

export type RadioProps = ChoiceProps

export function Radio(props: RadioProps) {
  const bindChoice = createChoiceRef()
  const rest = omit(props, 'xstyle', 'ref')
  return (
    <input
      {...rest}
      ref={[bindChoice, props.ref]}
      data-ui-choice=""
      type="radio"
      {...stylex.attrs(
        control.focus,
        choice.base,
        choice.mark,
        choice.radio,
        styles.interaction,
        feedback.paint,
        props.xstyle,
      )}
    />
  )
}
