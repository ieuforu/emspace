import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { DateRangePicker, type DateRange } from './DateRangePicker'

test('DateRangePicker submits two civil dates under one name and rejects invalid intervals', () => {
  const [range, setRange] = createSignal<DateRange | undefined>({
    start: '2024-02-28',
    end: '2024-03-01',
  })
  const change = vi.fn()
  const { getByRole } = render(() => (
    <form>
      <DateRangePicker
        label="Period"
        name="period"
        value={range()}
        onValueChange={change}
        min="2024-02-01"
        max="2024-03-15"
        maxRangeDays={3}
      />
    </form>
  ))
  const trigger = getByRole('button', { name: /Period, Feb 28.*Mar 1, 2024/ })
  const fields = () => new FormData(trigger.closest('form')!).getAll('period')
  expect(fields()).toEqual(['2024-02-28', '2024-03-01'])
  expect(trigger).toHaveTextContent('02/28/24 - 03/01/24')
  for (const [start, end] of [
    ['2024-02-28', '2024-03-02'],
    ['2024-02-29', '2024-02-28'],
    ['2024-02-29', '2024-02-30'],
    ['2024-01-31', '2024-02-01'],
    ['2024-03-15', '2024-03-16'],
    ['', ''],
  ]) {
    setRange({ start, end })
    flush()
    expect(fields()).toEqual(['', ''])
    expect(trigger).toHaveAccessibleName('Period, Select dates')
  }
  expect(change).not.toHaveBeenCalled()
})

test('DateRangePicker includes both endpoints when limits change and supports one-day ranges', () => {
  const [min, setMin] = createSignal('2024-03-10')
  const [limit, setLimit] = createSignal(2)
  const [range, setRange] = createSignal({ start: '2024-03-10', end: '2024-03-11' })
  const { getByRole } = render(() => (
    <form>
      <DateRangePicker
        label="Stay"
        name="stay"
        value={range()}
        onValueChange={vi.fn()}
        min={min()}
        max="2024-03-11"
        maxRangeDays={limit()}
        triggerShowIcon={false}
      />
    </form>
  ))
  const trigger = getByRole('button')
  const fields = () => new FormData(trigger.closest('form')!).getAll('stay')
  expect(trigger.querySelector('svg')).toBeNull()
  expect(fields()).toEqual(['2024-03-10', '2024-03-11'])
  setLimit(1)
  flush()
  expect(fields()).toEqual(['', ''])
  setRange({ start: '2024-03-11', end: '2024-03-11' })
  flush()
  expect(fields()).toEqual(['2024-03-11', '2024-03-11'])
  setMin('2024-03-12')
  flush()
  expect(trigger).toBeDisabled()
  expect(fields()).toEqual([])
})
