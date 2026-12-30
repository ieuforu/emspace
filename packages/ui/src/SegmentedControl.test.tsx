import { render, fireEvent } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { SegmentedControl } from './SegmentedControl'

const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week', disabled: true },
  { value: 'month', label: 'Month' },
]

test('one tab stop, arrow keys skip disabled segments, form reflects the controlled value', () => {
  const [value, setValue] = createSignal('day')
  const [disabled, setDisabled] = createSignal(false)
  const { getByRole, getAllByRole } = render(() => (
    <form>
      <SegmentedControl
        label="Period"
        value={value()}
        onValueChange={setValue}
        options={options}
        name="period"
        disabled={disabled()}
      />
    </form>
  ))
  const group = getByRole('radiogroup', { name: 'Period' })
  const [day, week, month] = getAllByRole('radio')
  const data = () => new FormData(group.closest('form')!).get('period')
  expect(day).toBeChecked()
  expect(day.tabIndex).toBe(0)
  expect(week).toBeDisabled()
  expect(month.tabIndex).toBe(-1)
  fireEvent.keyDown(day, { key: 'ArrowRight' })
  flush()
  expect(month).toHaveFocus()
  expect(month).toBeChecked()
  expect(data()).toBe('month')
  fireEvent.keyDown(month, { key: 'Home' })
  flush()
  expect(day).toHaveFocus()
  expect(data()).toBe('day')
  setDisabled(true)
  flush()
  expect(day).toBeDisabled()
  expect(data()).toBeNull()
})

test('RTL reverses horizontal movement and a declined change never changes selection', () => {
  const changed = vi.fn()
  const { getByRole, getAllByRole } = render(() => (
    <SegmentedControl
      label="Period"
      options={[...options, { value: 'year', label: 'Year' }]}
      value="day"
      onValueChange={changed}
      block
    />
  ))
  getByRole('radiogroup').style.direction = 'rtl'
  const [day, , month] = getAllByRole('radio')
  day.click()
  expect(changed).not.toHaveBeenCalled()
  fireEvent.keyDown(day, { key: 'ArrowLeft' })
  flush()
  expect(changed).toHaveBeenCalledWith('month')
  expect(month).toHaveFocus()
  expect(day).toBeChecked()
})

test('inline options keep the checked segment as the tab stop', () => {
  const { getByRole } = render(() => (
    <SegmentedControl
      label="Frequency"
      options={['Daily', 'Weekly'].map((value) => ({ value, label: value }))}
      value="Weekly"
      onValueChange={vi.fn()}
    />
  ))
  const weekly = getByRole('radio', { name: 'Weekly' })
  expect(weekly).toBeChecked()
  expect(weekly.tabIndex).toBe(0)
})
