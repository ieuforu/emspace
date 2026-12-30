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

import { createSignal, For, onSettled } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { DatePickerMode, DatePickerValue } from '@ui-sdk/core/date-picker'
import type { DateRangePickerProps } from './DateRangePicker'
const styles = stylex.create({
  panel: {
    // 7 × 30px dates with a 12px inset. Keep the panel in the viewport at large text sizes.
    width: 'min(14.625rem, 100dvw - 16px)',
    maxWidth: 'calc(100dvw - 16px)',
    paddingInline: 'min(0.75rem, 4dvw)',
    paddingBlock: 'min(0.625rem, 3dvw)',
    borderRadius: radius.md,
    '--day-size': 'min(1.875rem, (92dvw - 16px) / 7)',
  },
  header: { marginInline: '-0.125rem', marginBottom: space.xs },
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
    borderCollapse: 'separate',
    borderSpacing: '0 0.125rem',
  },
  rangeAction: {
    paddingInline: 'min(0.625rem, 2.5dvw)',
    fontSize: `min(${font.sm}, 5dvw)`,
    lineHeight: 1.3,
    minHeight: 'min(2rem, 10.5dvw)',
  },
  middle: {
    borderRadius: 0,
    color: color.text,
    backgroundColor: color.tint,
    '@media (forced-colors: active)': { textDecorationLine: 'underline' },
  },
  rangeStart: {
    borderStartEndRadius: 0,
    borderEndEndRadius: 0,
  },
  rangeEnd: {
    borderStartStartRadius: 0,
    borderEndStartRadius: 0,
  },
  shortcuts: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'min(0.25rem, 1.25dvw)',
    marginTop: 'min(0.25rem, 1.25dvw)',
  },
  heading: {
    fontSize: `min(${font.sm}, 6dvw)`,
    fontWeight: font.bold,
    textAlign: 'center',
    margin: 0,
  },
  week: { fontFamily: font.family },
  weekday: {
    fontFamily: font.family,
    fontSize: `min(${font.xs}, 5dvw)`,
    whiteSpace: 'nowrap',
    textAlign: 'center',
    color: color.muted,
    fontWeight: 400,
    height: 'var(--day-size)',
    padding: 0,
    lineHeight: 1,
  },
  nav: {
    color: color.muted,
    ':is([aria-disabled="true"])': { opacity: 0.55, cursor: 'not-allowed' },
    borderRadius: radius.full,
    width: 'min(1.75rem, 10dvw)',
    minHeight: 'min(1.75rem, 10dvw)',
    padding: 0,
    flexShrink: 0,
  },
  action: { fontSize: `min(${font.sm}, 5.5dvw)`, minHeight: 'min(2rem, 12dvw)' },
  day: {
    fontFamily: font.family,
    cursor: 'pointer',
    textAlign: 'center',
    padding: 0,
    height: 'var(--day-size)',
    lineHeight: 1,
    boxShadow: {
      '@media (hover: hover)': {
        ':hover:not([aria-disabled="true"])': 'inset 0 0 0 1px ' + color.text,
      },
    },
    backgroundColor: {
      default: 'transparent',
      ':active:not([aria-disabled="true"])': color.tint,
    },
    transitionProperty: 'background-color, box-shadow',
    transitionDuration: motion.feedback,
    transitionTimingFunction: motion.ease,
    ':is([aria-disabled="true"])': { opacity: 0.4, cursor: 'not-allowed' },

    fontWeight: 400,
    fontSize: `min(${font.bodySm}, 6dvw)`,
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
  today: {
    position: 'relative',
    '::after': {
      content: '""',
      position: 'absolute',
      bottom: '10%',
      left: '50%',
      transform: 'translateX(-50%)',
      width: 3,
      height: 3,
      borderRadius: radius.full,
      backgroundColor: 'currentColor',
    },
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
  props: Pick<DateRangePickerProps, 'min' | 'max' | 'disabled' | 'shortcuts' | 'clearable'> & {
    mode: DatePickerMode
    value: DatePickerValue
    onValueChange: (value: DatePickerValue) => void
    maxDays?: number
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
  const todayAvailable = () =>
    !((props.min && today() < props.min) || (props.max && today() > props.max))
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
        // The SDK keeps an unfinished anchor when dismissed by clicking outside.
        if (props.mode === 'range') controller.setValue(controller.getValue())
        setToday(localToday())
        setPointer(source === 'mouse' || source === 'touch' || source === 'pen')
      }}
      fixedWeeks={false}
      showOutsideDays={false}
      weekStartsOn={0}
      min={props.min}
      max={props.max}
      disabled={props.disabled}
      mode={props.mode}
      maxDays={props.maxDays}
      allowUnavailable
      value={props.value}
      onValueChange={props.onValueChange}
    >
      <DatePickerTrigger {...props.trigger}>{props.caption}</DatePickerTrigger>
      <DatePickerContent
        aria-label={props.trigger['aria-label']}
        onKeyDown={(event) => {
          setPointer(false)
          if (event.key === 'Escape' && props.mode === 'range') {
            event.preventDefault()
            event.stopPropagation()
            controller.close()
          }
        }}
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
        align="center"
        sideOffset={8}
        {...stylex.attrs(popover.surface, popover.popup, styles.panel)}
      >
        <div {...stylex.attrs(styles.row, styles.header)}>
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
                    state.today && styles.today,
                    state.selected &&
                      (!state.inRange || state.rangeStart || state.rangeEnd) &&
                      styles.selected,
                    state.inRange && !state.rangeStart && !state.rangeEnd && styles.middle,
                    state.rangeStart && !state.rangeEnd && styles.rangeStart,
                    state.rangeEnd && !state.rangeStart && styles.rangeEnd,
                    pointer() && styles.pointer,
                  ).class
                }
              />
            )}
          </CalendarWeeks>
        </CalendarGrid>
        {props.shortcuts?.length ? (
          <div {...stylex.attrs(styles.shortcuts)}>
            <For each={props.shortcuts}>
              {(shortcut) => (
                <DatePickerPreset
                  value={[shortcut.start, shortcut.end]}
                  disabled={shortcut.start > shortcut.end}
                  {...buttonAttrs('secondary', 'sm', styles.rangeAction)}
                >
                  {shortcut.label}
                </DatePickerPreset>
              )}
            </For>
          </div>
        ) : null}
        {(props.mode === 'range' || !props.clearable || todayAvailable()) && (
          <div {...stylex.attrs(styles.row, styles.actions)}>
            <button
              type="button"
              disabled={!props.value}
              onClick={() => {
                controller.close()
                props.onValueChange(null)
              }}
              {...buttonAttrs(
                'ghost',
                'sm',
                props.mode === 'range' ? styles.rangeAction : styles.action,
              )}
            >
              Clear
            </button>
            {props.mode === 'single' ? (
              <DatePickerPreset
                value={today()}
                disabled={!todayAvailable()}
                {...buttonAttrs('secondary', 'sm', styles.action)}
              >
                Today
              </DatePickerPreset>
            ) : (
              <button
                type="button"
                {...buttonAttrs('secondary', 'sm', styles.rangeAction)}
                onClick={() => controller.close()}
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </DatePickerContent>
    </Picker>
  )
}
