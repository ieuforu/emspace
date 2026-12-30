import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, choice, feedback, type ChoiceProps } from './base'

export type CheckboxProps = ChoiceProps & {
  /** The native mixed state is visual. Only checked controls form submission. */
  indeterminate?: boolean
}

export function Checkbox(props: CheckboxProps) {
  const rest = omit(props, 'xstyle', 'indeterminate', 'prop:indeterminate')
  return (
    <input
      {...rest}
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
