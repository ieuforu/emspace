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
import { color, font, motion, radius, space } from './tokens.stylex'

import { createSignal, onSettled } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { DatePickerProps } from './DatePicker'
const styles = stylex.create({
  panel: {
    // Match the popup's 8px collision padding even when the root text doubles.
    width: 'min(19rem, 100dvw - 16px)',
    maxWidth: 'calc(100dvw - 16px)',
    '--calendar-inset': {
      default: 'min(0.75rem, 4dvw)',
      '@media (max-height: 48rem)': 'min(0.5rem, 2.5dvw)',
    },
    borderRadius: 'calc(var(--ui-radius) + var(--calendar-inset))',
    padding: 'var(--calendar-inset)',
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
  heading: {
    fontSize: `min(${font.control}, 6dvw)`,
    fontWeight: font.bold,
    textAlign: 'center',
    margin: 0,
  },
  week: { fontFamily: font.family },
  weekday: {
    fontSize: `min(${font.xs}, 5dvw)`,
    whiteSpace: 'nowrap',
    textAlign: 'center',
    color: color.muted,
    lineHeight: { default: 2.4, '@media (max-height: 48rem)': 2 },
  },
  nav: {
    borderRadius: radius.sm,
    width: 'min(2rem, 12dvw)',
    minHeight: 'min(2rem, 12dvw)',
    paddingInline: 0,
    flexShrink: 0,
  },
  action: { fontSize: `min(${font.sm}, 5.5dvw)`, minHeight: 'min(2rem, 12dvw)' },
  day: {
    fontFamily: font.family,
    cursor: 'pointer',
    textAlign: 'center',
    padding: 0,
    height: {
      default: 'min(2.25rem, 12dvw)',
      '@media (max-height: 48rem)': 'min(2rem, 11dvw)',
      '@media (max-height: 41rem)': 'min(1.75rem, 10dvw)',
    },
    backgroundColor: {
      default: 'transparent',
      '@media (hover: hover)': { ':hover:not([aria-disabled="true"]):not(:active)': color.surface },
      ':active:not([aria-disabled="true"])': color.tint,
    },
    transitionProperty: 'background-color',
    transitionDuration: motion.feedback,
    transitionTimingFunction: motion.ease,
    ':is([aria-disabled="true"])': { opacity: 0.5, cursor: 'not-allowed' },

    fontWeight: 450,
    fontSize: `min(${font.sm}, 6.25dvw)`,
    fontVariantNumeric: 'lining-nums tabular-nums',
    letterSpacing: 'normal',
    outlineOffset: -2,
    borderRadius: radius.full,
  },
  // The focus indicator is inside the cell so it never clips on narrow grids.
  // Selected days need the foreground ink there, distinct from their fill.
  selected: {
    backgroundColor: {
      default: color.accent,
      '@media (hover: hover)': { ':hover:not(:active)': color.hover },
      ':active': color.active,
    },
    transitionDuration: '0ms',
    color: color.onAccent,
    outlineOffset: -4,
    ':focus-visible': { outlineColor: color.onAccent },
    '@media (forced-colors: active)': {
      ':focus-visible': { outlineColor: 'HighlightText' },
    },
  },
  pointer: { outlineStyle: { ':focus-visible': 'none' } },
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
  const [today, setToday] = createSignal(localToday())
  // Chromium may carry :focus-visible from Escape through a pointer reopen.
  const [pointer, setPointer] = createSignal(false)
  const controller = createDatePickerController()
  onSettled(() => {
    controller.setOpen(true)
  })
  return (
    <Picker
      controller={controller}
      locale="en-US"
      weekdayFormat="two-letter"
      today={today()}
      onOpenChange={(open, { source }) => {
        if (!open) return
        setToday(localToday())
        setPointer(source === 'mouse' || source === 'touch' || source === 'pen')
      }}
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
        onKeyDown={() => setPointer(false)}
        onFocusIn={(event) => {
          // The SDK moves focus without scrolling. Reveal the focused row on short viewports.
          const panel = event.currentTarget
          const day = event.target
          if (!(day instanceof HTMLElement)) return
          requestAnimationFrame(() => {
            if (panel.scrollHeight > panel.clientHeight && day.matches(':focus'))
              day.scrollIntoView({ block: 'nearest' })
          })
        }}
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
                    pointer() && styles.pointer,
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
            {...buttonAttrs('ghost', 'sm', styles.action)}
          >
            Clear
          </button>
          <DatePickerPreset
            value={today()}
            disabled={!!((props.min && today() < props.min) || (props.max && today() > props.max))}
            {...buttonAttrs('secondary', 'sm', styles.action)}
          >
            Today
          </DatePickerPreset>
        </div>
      </DatePickerContent>
    </Picker>
  )
}
