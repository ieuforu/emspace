import * as stylex from '@stylexjs/stylex'
import type { DatePickerValue } from '@ui-sdk/core/date-picker'
import type { DateRangePickerProps } from './DateRangePicker'
import { daysBetween, isISODate } from '@ui-sdk/core/date'
import { createMemo, createSignal, Show } from 'solid-js'
import { Icon } from './Icon'
import { buttonAttrs } from './Button'
import { control } from './base'
import { selectControl } from './selectControl.stylex'
import { color, font, space } from './tokens.stylex'

const styles = stylex.create({
  trigger: {
    fontSize: font.control,
    gap: space.sm,
    '--ui-button-fill': 'transparent',
    letterSpacing: 'normal',
    textAlign: 'start',
    fontVariantNumeric: 'lining-nums tabular-nums',
    '@media (hover: hover)': {
      ':hover:not(:disabled):not([aria-invalid="true"])': {
        '--ui-button-shadow': 'inset 0 0 0 1px color-mix(in srgb, var(--ui-text) 25%, transparent)',
      },
    },
    '--ui-button-shadow': {
      default: 'inset 0 0 0 1px ' + color.stroke,
      ':is([aria-expanded="true"]):not([aria-invalid="true"])':
        'inset 0 0 0 1px color-mix(in srgb, var(--ui-text) 25%, transparent)',
      ':is([aria-invalid="true"])': 'inset 0 0 0 1px ' + color.danger,
    },
  },
  wrapper: { position: 'relative', width: '100%', minWidth: 0 },
  calendar: { marginInlineStart: '-0.25rem' },
  text: { flexGrow: 1, minWidth: 0, overflowWrap: 'anywhere' },
  reserve: { paddingInlineEnd: 'var(--select-target)' },
  placeholder: { color: color.muted },
})
const full = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const rangeLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const short = new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  day: '2-digit',
  year: '2-digit',
  timeZone: 'UTC',
})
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
  clearable?: boolean
  clearLabel?: string
  xstyle?: stylex.StyleXStyles
}

export function DatePicker(props: DatePickerProps) {
  return <DateField {...props} mode="single" />
}

type FieldProps =
  | (DatePickerProps & { mode: 'single' })
  | (DateRangePickerProps & { mode: 'range' })

// Both triggers render without the calendar bundle, even in forms that never open it.
export function DateField(props: FieldProps) {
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
  const maxDays = createMemo(() => {
    const days = props.mode === 'range' ? props.maxRangeDays : undefined
    return days && Number.isFinite(days) && days >= 1 ? Math.floor(days) : undefined
  })
  const value = createMemo<DatePickerValue>(() => {
    const date = props.value
    if (!date) return null
    const [start, end] = typeof date === 'string' ? [date, date] : [date.start, date.end]
    const lower = min()
    const upper = max()
    const days = maxDays()
    if (
      !isISODate(start) ||
      !isISODate(end) ||
      start > end ||
      (lower && start < lower) ||
      (upper && end > upper) ||
      (days && daysBetween(start, end) >= days)
    )
      return null
    return typeof date === 'string' ? date : [start, end]
  })
  const fields = createMemo(() => {
    const date = value()
    return Array.isArray(date) ? date : [date ?? '', '']
  })
  function commit(next: DatePickerValue) {
    if (props.mode === 'range') {
      props.onValueChange(Array.isArray(next) ? { start: next[0], end: next[1] } : undefined)
    } else {
      props.onValueChange(typeof next === 'string' ? next : '')
    }
  }
  const canClear = () => props.clearable && !disabled() && !!value()
  const text = createMemo(() => {
    const date = value()
    if (Array.isArray(date)) return rangeLabel.formatRange(new Date(date[0]), new Date(date[1]))
    if (date) return full.format(new Date(date))
    return props.placeholder ?? (props.mode === 'range' ? 'Select dates' : 'Select date')
  })
  const captionText = createMemo(() => {
    const date = value()
    if (!date) return text()
    if (typeof date === 'string') return short.format(new Date(date))
    const shortcut =
      props.mode === 'range' &&
      props.shortcuts?.find((item) => item.start === date[0] && item.end === date[1])
    if (shortcut) return shortcut.label
    const start = short.format(new Date(date[0]))
    return date[0] === date[1] ? start : start + ' - ' + short.format(new Date(date[1]))
  })
  const label = () => props.label + ', ' + text()
  const trigger = () => ({
    id: props.id,
    'aria-label': label(),
    'aria-invalid': props['aria-invalid'],
    'aria-describedby': props['aria-describedby'],
    ...buttonAttrs('secondary', 'md', [
      selectControl.trigger,
      styles.trigger,
      !value() && styles.placeholder,
      props.xstyle,
    ]),
  })
  const caption = () => (
    <>
      {props.triggerShowIcon !== false && (
        <Icon name="calendar" size={18} xstyle={styles.calendar} />
      )}
      <span {...stylex.attrs(styles.text, canClear() && styles.reserve)}>{captionText()}</span>
      {props.triggerShowIcon !== false && (
        <Icon name="chevronsUpDown" size={16} xstyle={selectControl.indicator} />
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
  const opener = () => (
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
            mode={props.mode}
            clearable={props.clearable}
            maxDays={maxDays()}
            shortcuts={props.mode === 'range' ? props.shortcuts : undefined}
            onValueChange={commit}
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
  )
  return (
    <>
      {props.clearable ? (
        <div {...stylex.attrs(selectControl.field, styles.wrapper)}>
          {opener()}
          {canClear() && (
            <button
              type="button"
              aria-label={props.clearLabel ?? 'Clear ' + props.label}
              {...stylex.attrs(control.focus, selectControl.icon, selectControl.clear)}
              onClick={(event) => {
                event.currentTarget.parentElement
                  ?.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')
                  ?.focus({ preventScroll: true })
                commit(null)
              }}
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
      ) : (
        opener()
      )}
      {failed() ? <span role="alert">Calendar unavailable. Try again.</span> : null}
      {props.name ? (
        <>
          <input type="hidden" name={props.name} value={fields()[0]} disabled={disabled()} />
          {props.mode === 'range' && (
            <input type="hidden" name={props.name} value={fields()[1]} disabled={disabled()} />
          )}
        </>
      ) : null}
    </>
  )
}
