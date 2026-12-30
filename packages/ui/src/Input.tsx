import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, feedback, field, type UIProps } from './base'
import { IconButton } from './Icon'
import { color, space } from './tokens.stylex'

const styles = stylex.create({
  number: { fontVariantNumeric: 'lining-nums tabular-nums', letterSpacing: 'normal' },
  group: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    paddingBlock: 0,
    cursor: { default: 'text', ':has(input:disabled)': 'not-allowed' },
    backgroundColor: { ':has(input:disabled)': color.surface },
  },
  withClear: { paddingInlineEnd: space.icon },
  clearSlot: { display: 'flex', flexShrink: 0, width: space.xl, height: space.xl },
  slot: {
    display: { default: 'inline-flex', ':empty': 'none' },
    alignItems: 'center',
    minWidth: 0,
    maxWidth: '35%',
    color: color.muted,
    overflowWrap: 'anywhere',
    marginInlineStart: { ':first-child': '-0.125rem' },
    marginInlineEnd: { ':last-child': '-0.125rem' },
  },
  editor: {
    flexGrow: 1,
    alignSelf: 'stretch',
    minWidth: 0,
    width: 0,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    outlineStyle: 'none',
    font: 'inherit',
    cursor: 'inherit',
    backgroundColor: 'transparent',
    color: { default: 'inherit', '::placeholder': color.muted, ':disabled': color.disabled },
  },
  customClear: { '::-webkit-search-cancel-button': { display: 'none' } },
  clear: { width: space.xl, minHeight: space.xl, color: color.muted, outlineOffset: -2 },
})

// A click in the gutter should place the caret at the corresponding text edge.
function selectEdge(input: HTMLInputElement, event: MouseEvent) {
  input.focus({ preventScroll: true })
  if (input.selectionStart === null || input.disabled) return
  if (event.detail >= 3) return input.select()
  const rect = input.getBoundingClientRect()
  const left = event.clientX < rect.left + rect.width / 2
  const start = getComputedStyle(input).direction === 'rtl' ? !left : left
  const value = input.value
  if (event.detail === 2) {
    const index = start ? value.search(/\S/u) : value.trimEnd().length - 1
    const word = new Intl.Segmenter(undefined, { granularity: 'word' })
      .segment(value)
      .containing(index)
    if (word) return input.setSelectionRange(word.index, word.index + word.segment.length)
  }
  const offset = start ? 0 : value.length
  input.setSelectionRange(offset, offset)
}

export type InputProps = Omit<UIProps<'input'>, 'children' | 'type'> & {
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'
  startAdornment?: JSX.Element
  endAdornment?: JSX.Element
  /** For controlled fields. Set value to an empty string in the callback. */
  onClear?: () => void
  clearLabel?: string
}

export function Input(props: InputProps) {
  const rest = omit(
    props,
    'xstyle',
    'startAdornment',
    'endAdornment',
    'onClear',
    'clearLabel',
    'ref',
  )
  // Use the supplied slots, not their current contents, to keep the editor mounted while typing.
  const adorned = () => 'startAdornment' in props || 'endAdornment' in props || 'onClear' in props
  const plain = () => (
    <input
      {...rest}
      ref={props.ref}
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
  let input!: HTMLInputElement
  function bind(node: HTMLInputElement) {
    input = node
  }
  const disabled = () => props.disabled === true || props.disabled === ''
  const canClear = () =>
    !!props.onClear &&
    props.value != null &&
    props.value !== '' &&
    !disabled() &&
    props.readonly !== true &&
    props.readonly !== ''
  return (
    <>
      {adorned() ? (
        <span
          aria-invalid={props['aria-invalid']}
          data-disabled={disabled() ? '' : undefined}
          onMouseDown={(event) => {
            if (event.button !== 0) return
            const action = event.target.closest(
              'input, textarea, select, button, a, [role=button], [role=menuitem], [tabindex], [contenteditable]',
            )
            if (event.currentTarget.contains(action)) return
            event.preventDefault()
            selectEdge(input, event)
          }}
          {...stylex.attrs(
            control.base,
            feedback.paint,
            field.sizing,
            field.base,
            styles.group,
            props.onClear && !props.endAdornment ? styles.withClear : null,
            props.xstyle,
          )}
        >
          {'startAdornment' in props ? (
            <span data-input-adornment="" {...stylex.attrs(styles.slot)}>
              {props.startAdornment}
            </span>
          ) : null}
          <input
            {...rest}
            ref={[bind, props.ref]}
            data-focus-ring="single"
            {...stylex.attrs(
              styles.editor,
              props.type === 'number' && styles.number,
              props.onClear && styles.customClear,
            )}
          />
          {props.onClear ? (
            <span {...stylex.attrs(styles.clearSlot)}>
              {canClear() ? (
                <IconButton
                  icon="close"
                  size="sm"
                  label={props.clearLabel ?? 'Clear'}
                  xstyle={styles.clear}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    input.focus()
                    props.onClear?.()
                  }}
                />
              ) : null}
            </span>
          ) : null}
          {'endAdornment' in props ? (
            <span data-input-adornment="" {...stylex.attrs(styles.slot)}>
              {props.endAdornment}
            </span>
          ) : null}
        </span>
      ) : (
        plain()
      )}
    </>
  )
}
