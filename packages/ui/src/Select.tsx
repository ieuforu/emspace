import * as stylex from '@stylexjs/stylex'
import { omit, onSettled } from 'solid-js'
import { trackSelectFocus } from './pickerFocus'
import { control, feedback, field, type UIProps } from './base'
import { color, space } from './tokens.stylex'

// Draw the chevron on the select itself so its whole surface remains clickable.
const styles = stylex.create({
  dropdown: {
    cursor: { default: 'pointer', ':disabled': 'not-allowed' },
    '@media (forced-colors: none)': {
      appearance: 'none',
      paddingInlineEnd: 'calc(var(--ui-control-padding) + 1.25rem)',
      backgroundImage: `linear-gradient(45deg, transparent 38%, ${color.muted} 42% 58%, transparent 62%), linear-gradient(-45deg, transparent 38%, ${color.muted} 42% 58%, transparent 62%)`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: '5px 5px',
      backgroundPosition: {
        default: `right calc(${space.fieldInset} + 8px) center, right calc(${space.fieldInset} + 3px) center`,
        ':dir(rtl)': `left calc(${space.fieldInset} + 3px) center, left calc(${space.fieldInset} + 8px) center`,
      },
    },
  },
})

export type SelectProps = UIProps<'select'>

export function Select(props: SelectProps) {
  const rest = omit(props, 'xstyle', 'children', 'ref')
  let select!: HTMLSelectElement
  function bind(node: HTMLSelectElement) {
    select = node
  }
  onSettled(() => trackSelectFocus(select.ownerDocument))
  return (
    <select
      {...rest}
      ref={[bind, props.ref]}
      data-ui-select=""
      {...stylex.attrs(
        control.base,
        feedback.paint,
        field.sizing,
        field.base,
        !props.multiple && Number(props.size ?? 0) <= 1 && styles.dropdown,
        props.xstyle,
      )}
    >
      {props.children}
    </select>
  )
}
