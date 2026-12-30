import { DateField, type DatePickerProps } from './DatePicker'

export type DateRange = { start: string; end: string }
export type DateRangePickerProps = Omit<DatePickerProps, 'value' | 'onValueChange'> & {
  /** ISO dates, inclusive. Both endpoints submit under the same name, start first. */
  value?: DateRange
  onValueChange: (range: DateRange | undefined) => void
  /** Includes both endpoints. A value of 1 permits a single day. */
  maxRangeDays?: number
  shortcuts?: readonly (DateRange & { label: string })[]
}

export function DateRangePicker(props: DateRangePickerProps) {
  return <DateField {...props} mode="range" />
}
