import * as stylex from '@stylexjs/stylex'
import { omit, onSettled } from 'solid-js'
import { trackSelectFocus } from './pickerFocus'
import { control, feedback, field, type UIProps } from './base'
import { color, font, space } from './tokens.stylex'
import { selectControl } from './selectControl.stylex'

// Keep the platform picker, including its keyboard and forced-color behavior.
// Paint two mirrored chevrons without requiring a wrapper around the select.
const styles = stylex.create({
  dropdown: {
    maxWidth: '100%',
    fontSize: font.control,
    textOverflow: 'ellipsis',
    cursor: { default: 'pointer', ':disabled': 'not-allowed' },
    '@media (forced-colors: none)': {
      appearance: 'none',
      paddingInlineEnd: 'calc(var(--ui-control-padding) + 1.25rem)',
      '--select-slash': `linear-gradient(-45deg, transparent 32%, ${color.muted} 42% 58%, transparent 68%)`,
      '--select-backslash': `linear-gradient(45deg, transparent 32%, ${color.muted} 42% 58%, transparent 68%)`,
      backgroundImage:
        'var(--select-slash), var(--select-backslash), var(--select-backslash), var(--select-slash)',
      backgroundRepeat: 'no-repeat',
      backgroundSize: '0.25rem 0.25rem',
      // X offsets alternate per stroke. The two pairs straddle the centerline.
      backgroundPositionX: {
        default: `calc(100% - ${space.control} - 0.25rem), calc(100% - ${space.control})`,
        ':dir(rtl)': `${space.control}, calc(${space.control} + 0.25rem)`,
      },
      backgroundPositionY:
        'calc(50% - 0.25rem), calc(50% - 0.25rem), calc(50% + 0.25rem), calc(50% + 0.25rem)',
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
        !props.multiple && Number(props.size ?? 0) <= 1 && [selectControl.trigger, styles.dropdown],
        props.xstyle,
      )}
    >
      {props.children}
    </select>
  )
}
