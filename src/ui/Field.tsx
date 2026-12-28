import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { createUniqueId, omit } from 'solid-js'
import { typography, type UIProps } from './base'
import { color, space } from './tokens.stylex'
import { Icon } from './Icon'

const styles = stylex.create({
  field: { display: 'grid', minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)', gap: space.icon },
  row: { display: 'flex', gap: space.sm, alignItems: 'baseline', justifyContent: 'space-between' },
  label: {
    cursor: { default: 'pointer', ':is([data-disabled])': 'not-allowed' },
    color: { default: color.text, ':is([data-disabled])': color.disabled },
    overflowWrap: 'anywhere',
  },
  detail: {
    textAlign: 'end',
    overflowWrap: 'anywhere',
    fontVariantNumeric: 'lining-nums tabular-nums',
  },
  error: { display: 'flex', alignItems: 'start', gap: space.xs, color: color.danger },
  message: { overflowWrap: 'anywhere', margin: 0, lineHeight: 1.5 },
  icon: { marginBlockStart: 'calc((1lh - 15px) / 2)' },
})
export type LabelProps = UIProps<'label'>
export function Label(props: LabelProps) {
  const rest = omit(props, 'xstyle', 'children')
  return (
    <label {...rest} {...stylex.attrs(typography.label, styles.label, props.xstyle)}>
      {props.children}
    </label>
  )
}
export type FieldControl = {
  readonly id: string
  readonly required?: boolean
  readonly disabled?: boolean
  readonly 'aria-invalid': 'true' | 'false'
  readonly 'aria-describedby'?: string
}
export type FieldProps = {
  label: string
  id?: string
  description?: string
  error?: string
  required?: boolean
  disabled?: boolean
  detail?: JSX.Element
  children: (control: FieldControl) => JSX.Element
  xstyle?: stylex.StyleXStyles
}
export function Field(props: FieldProps) {
  const uid = createUniqueId()
  const id = () => props.id ?? uid
  const invalid = () => !!props.error && !props.disabled
  // A stable binding keeps the actual control and its selection intact while errors change.
  const control: FieldControl = {
    get id() {
      return id()
    },
    get required() {
      return props.required
    },
    get disabled() {
      return props.disabled
    },
    get 'aria-invalid'() {
      return invalid() ? 'true' : 'false'
    },
    get 'aria-describedby'() {
      return invalid() || props.description ? id() + '-message' : undefined
    },
  }
  return (
    <div
      data-invalid={invalid() ? '' : undefined}
      data-disabled={props.disabled ? '' : undefined}
      data-required={props.required ? '' : undefined}
      {...stylex.attrs(styles.field, props.xstyle)}
    >
      <div {...stylex.attrs(styles.row)}>
        <Label for={id()} data-disabled={props.disabled ? '' : undefined}>
          {props.label}
        </Label>
        {props.detail != null ? (
          <span {...stylex.attrs(typography.caption, styles.detail)}>{props.detail}</span>
        ) : null}
      </div>
      {props.children(control)}
      <div
        id={id() + '-message'}
        aria-live="polite"
        hidden={!invalid() && !props.description}
        {...stylex.attrs(typography.caption, styles.message)}
      >
        {invalid() ? (
          <span {...stylex.attrs(styles.error)}>
            <Icon name="danger" size={15} xstyle={styles.icon} />
            {props.error}
          </span>
        ) : (
          props.description
        )}
      </div>
    </div>
  )
}
