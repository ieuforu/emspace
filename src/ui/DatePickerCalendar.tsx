import {
  DatePicker as Picker,
  DatePickerContent,
  DatePickerTrigger,
  createDatePickerController,
  DatePickerPreset,
  CalendarGrid,
  CalendarWeekdays,
  CalendarWeekday,
  CalendarWeeks,
  CalendarDay,
  CalendarPrevious,
  CalendarNext,
  CalendarHeading,
} from '@ui-sdk/solid/date-picker'
import * as stylex from '@stylexjs/stylex'
import { Icon } from './Icon'
import { buttonAttrs } from './Button'
import { control, popover } from './base'
import { localToday } from './calendar'
import { color, font, radius, space } from './tokens.stylex'

import { onSettled } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { DatePickerProps } from './DatePicker'
const styles = stylex.create({
  panel: {
    width: 'min(19rem, 100dvw - 1rem)',
    borderRadius: {
      default: 'calc(var(--ui-radius) + 0.75rem)',
      '@media (max-height: 48rem)': 'calc(var(--ui-radius) + 0.5rem)',
    },
    padding: { default: space.md, '@media (max-height: 48rem)': space.sm },
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.xs,
    fontSize: font.control,
    fontFamily: font.family,
    fontVariantNumeric: 'lining-nums tabular-nums',
  },
  grid: {
    width: '100%',
    tableLayout: 'fixed',
    borderSpacing: { default: space.xs, '@media (max-height:48rem)': 0 },
  },
  heading: { fontSize: font.control, fontWeight: 550, margin: 0 },
  week: { fontFamily: font.family },
  weekday: {
    fontSize: font.xs,
    textAlign: 'center',
    color: color.muted,
    lineHeight: { default: 2.4, '@media (max-height: 48rem)': 2 },
  },
  nav: { borderRadius: radius.sm, width: '2rem', paddingInline: 0 },
  day: {
    fontFamily: font.family,
    cursor: 'pointer',
    textAlign: 'center',
    padding: 0,
    height: {
      default: '2.25rem',
      '@media (max-height: 48rem)': '2rem',
      '@media (max-height: 41rem)': '1.75rem',
    },
    backgroundColor: { default: 'transparent', ':hover': color.surface },
    ':is([aria-disabled="true"])': { opacity: 0.5, cursor: 'not-allowed' },

    fontWeight: 450,
    fontSize: font.sm,
    fontVariantNumeric: 'lining-nums tabular-nums',
    letterSpacing: 'normal',
    outlineOffset: -2,
    borderRadius: radius.sm,
  },
  // The focus indicator is inside the cell so it never clips on narrow grids.
  // Selected days need the foreground ink there, distinct from their fill.
  selected: {
    backgroundColor: { default: color.accent, ':hover': color.hover },
    color: color.onAccent,
    outlineOffset: -4,
    ':focus-visible': { outlineColor: color.onAccent },
    '@media (forced-colors: active)': {
      ':focus-visible': { outlineColor: 'HighlightText' },
    },
  },
  muted: { color: color.muted },
  today: {
    boxShadow: 'inset 0 0 0 1px ' + color.accent,
    '@media (forced-colors: active)': {
      boxShadow: 'none',
      textDecorationLine: 'underline',
      textUnderlineOffset: '0.125em',
    },
  },
  actions: {
    marginTop: { default: space.sm, '@media (max-height: 48rem)': space.xs },
    paddingTop: { default: space.sm, '@media (max-height: 48rem)': space.xs },
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: color.line,
  },
})

export function Calendar(
  props: DatePickerProps & {
    trigger: {
      id?: string
      'aria-label': string
      'aria-invalid'?: 'true' | 'false'
      'aria-describedby'?: string
      class?: string
      style?: string
    }
    caption: JSX.Element
  },
) {
  const today = localToday()
  const controller = createDatePickerController()
  onSettled(() => {
    controller.setOpen(true)
  })
  return (
    <Picker
      controller={controller}
      locale="en-US"
      fixedWeeks
      showOutsideDays
      weekStartsOn={0}
      min={props.min}
      max={props.max}
      disabled={props.disabled}
      value={props.value || null}
      onValueChange={(value) => props.onValueChange(typeof value === 'string' ? value : '')}
    >
      <DatePickerTrigger {...props.trigger}>{props.caption}</DatePickerTrigger>
      <DatePickerContent
        aria-label={props.trigger['aria-label']}
        align="start"
        sideOffset={8}
        {...stylex.attrs(popover.surface, popover.popup, styles.panel)}
      >
        <div {...stylex.attrs(styles.row)}>
          <CalendarPrevious aria-label="Previous month" {...buttonAttrs('ghost', 'sm', styles.nav)}>
            <Icon name="chevronLeft" size={16} />
          </CalendarPrevious>
          <CalendarHeading {...stylex.attrs(styles.heading)} />
          <CalendarNext aria-label="Next month" {...buttonAttrs('ghost', 'sm', styles.nav)}>
            <Icon name="chevronRight" size={16} />
          </CalendarNext>
        </div>
        <CalendarGrid {...stylex.attrs(styles.grid)}>
          <CalendarWeekdays>
            {(index) => <CalendarWeekday index={index} {...stylex.attrs(styles.weekday)} />}
          </CalendarWeekdays>
          <CalendarWeeks {...stylex.attrs(styles.week)}>
            {(cell) => (
              <CalendarDay
                value={cell.date}
                data-date={cell.date}
                class={(state) =>
                  stylex.attrs(
                    control.focus,
                    styles.day,
                    state.outside && !state.selected && styles.muted,
                    state.today && styles.today,
                    state.selected && styles.selected,
                  ).class
                }
              />
            )}
          </CalendarWeeks>
        </CalendarGrid>
        <div {...stylex.attrs(styles.row, styles.actions)}>
          <button
            type="button"
            disabled={!props.value}
            onClick={() => {
              controller.close()
              props.onValueChange('')
            }}
            {...buttonAttrs('ghost', 'sm')}
          >
            Clear
          </button>
          <DatePickerPreset
            value={today}
            disabled={!!((props.min && today < props.min) || (props.max && today > props.max))}
            {...buttonAttrs('secondary', 'sm')}
          >
            Today
          </DatePickerPreset>
        </div>
      </DatePickerContent>
    </Picker>
  )
}
