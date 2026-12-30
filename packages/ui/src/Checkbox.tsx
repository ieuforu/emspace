import * as stylex from '@stylexjs/stylex'
import { createChoiceRef } from './pickerFocus'
import { omit } from 'solid-js'
import { control, choice, feedback, type ChoiceProps } from './base'

export type CheckboxProps = ChoiceProps & {
  /** The native mixed state is visual. Only checked controls form submission. */
  indeterminate?: boolean
}

export function Checkbox(props: CheckboxProps) {
  const bindChoice = createChoiceRef()
  const rest = omit(props, 'xstyle', 'ref', 'indeterminate', 'prop:indeterminate')
  return (
    <input
      {...rest}
      ref={[bindChoice, props.ref]}
      data-ui-choice=""
      type="checkbox"
      prop:indeterminate={props.indeterminate ?? props['prop:indeterminate']}
      {...stylex.attrs(
        control.focus,
        choice.base,
        choice.mark,
        choice.checkbox,
        feedback.paint,
        props.xstyle,
      )}
    />
  )
}
