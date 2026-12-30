import * as stylex from '@stylexjs/stylex'
import { isISODate } from '@ui-sdk/core/date'
import { createMemo, createSignal, Show } from 'solid-js'
import { Icon } from './Icon'
import { buttonAttrs } from './Button'
import { field } from './base'
import { color, shadow } from './tokens.stylex'

const styles = stylex.create({
  trigger: {
    justifyContent: 'space-between',
    borderRadius: 'var(--ui-field-radius)',
    fontWeight: 400,
    letterSpacing: 'normal',
    textAlign: 'start',
    fontVariantNumeric: 'lining-nums tabular-nums',
    '@media (hover: hover)': {
      ':hover:not(:disabled):not([aria-invalid="true"])': {
        '--ui-button-shadow': 'inset 0 0 0 1px ' + color.edge + ', ' + shadow.well,
      },
    },
    '--ui-button-shadow': {
      default: 'inset 0 0 0 1px ' + color.stroke + ', ' + shadow.well,
      ':is([aria-invalid="true"])': 'inset 0 0 0 1px ' + color.danger,
    },
  },
  placeholder: { color: color.muted },
})
const full = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
export type DatePickerProps = {
  label: string
  value?: string
  onValueChange: (value: string) => void
  min?: string
  max?: string
  name?: string
  id?: string
  'aria-invalid'?: 'true' | 'false'
  'aria-describedby'?: string
  disabled?: boolean
  placeholder?: string
  triggerShowIcon?: boolean
  xstyle?: stylex.StyleXStyles
}

// The gallery renders the trigger on every visit. Load the calendar only on first use.
export function DatePicker(props: DatePickerProps) {
  const [calendar, setCalendar] = createSignal<typeof import('./DatePickerCalendar')>()
  const [busy, setBusy] = createSignal(false)
  const [failed, setFailed] = createSignal(false)
  // Validate before formatting. Date alone would roll February 30 into March.
  const min = createMemo(() => (isISODate(props.min) ? props.min : undefined))
  const max = createMemo(() => (isISODate(props.max) ? props.max : undefined))
  const disabled = () => {
    const start = min()
    const end = max()
    return props.disabled || !!(start && end && start > end)
  }
  const value = createMemo(() => {
    const date = props.value
    const start = min()
    const end = max()
    if (!isISODate(date) || (start && date < start) || (end && date > end)) return ''
    return date
  })
  const text = () =>
    value() ? full.format(new Date(value())) : (props.placeholder ?? 'Select date')
  const label = () => props.label + ', ' + text()
  const trigger = () => ({
    id: props.id,
    'aria-label': label(),
    'aria-invalid': props['aria-invalid'],
    'aria-describedby': props['aria-describedby'],
    ...buttonAttrs('secondary', 'md', [
      field.sizing,
      styles.trigger,
      !value() && styles.placeholder,
      props.xstyle,
    ]),
  })
  const caption = () => (
    <>
      {text()}
      {props.triggerShowIcon !== false && (
        <Icon name="calendar" size={16} xstyle={styles.placeholder} />
      )}
    </>
  )
  async function launch(button: HTMLButtonElement) {
    if (busy()) return
    button.focus({ preventScroll: true })
    setBusy(true)
    setFailed(false)
    try {
      const module = await import('./DatePickerCalendar')
      if (button.isConnected && button.matches(':focus') && !button.disabled && busy())
        setCalendar(module)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Show
        keyed
        when={calendar()}
        fallback={
          <button
            type="button"
            {...trigger()}
            disabled={disabled()}
            aria-haspopup="dialog"
            aria-expanded="false"
            aria-busy={busy() ? 'true' : undefined}
            onClick={(e) => void launch(e.currentTarget)}
            onKeyDown={(e) => {
              if (busy() && e.key === 'Escape') {
                e.preventDefault()
                e.stopPropagation()
                setBusy(false)
              }
            }}
          >
            {caption()}
          </button>
        }
      >
        {(module) => {
          const Calendar = module.Calendar
          return (
            <Calendar
              {...props}
              min={min()}
              max={max()}
              disabled={disabled()}
              value={value()}
              trigger={trigger()}
              caption={caption()}
            />
          )
        }}
      </Show>
      {failed() ? <span role="alert">Calendar unavailable. Try again.</span> : null}
      {props.name ? (
        <input type="hidden" name={props.name} value={value()} disabled={disabled()} />
      ) : null}
    </>
  )
}
