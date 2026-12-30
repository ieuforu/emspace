import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { DatePicker } from './DatePicker'

test('DatePicker preserves civil dates and never submits a rolled-over or malformed value', () => {
  const [date, setDate] = createSignal('2024-02-29')
  const change = vi.fn()
  const { getByRole } = render(() => (
    <form>
      <DatePicker label="Due" name="due" value={date()} onValueChange={change} />
    </form>
  ))
  const trigger = getByRole('button', { name: 'Due, February 29, 2024' })
  const submitted = () => new FormData(trigger.closest('form')!).get('due')
  expect(submitted()).toBe('2024-02-29')
  for (const invalid of ['2023-02-29', '2024-04-31', '2024-01-01T23:30:00-08:00', 'bad']) {
    setDate(invalid)
    flush()
    expect(trigger).toHaveAccessibleName('Due, Select date')
    expect(submitted()).toBe('')
  }
  expect(change).not.toHaveBeenCalled()
})

test('DatePicker supports inclusive and changing limits and an optional trigger icon', () => {
  const [min, setMin] = createSignal('2024-03-01')
  const [max, setMax] = createSignal('2024-03-01')
  const [icon, setIcon] = createSignal<boolean>()
  const { getByRole } = render(() => (
    <form>
      <DatePicker
        label="Due"
        name="due"
        value="2024-03-01"
        min={min()}
        max={max()}
        onValueChange={vi.fn()}
        triggerShowIcon={icon()}
      />
    </form>
  ))
  const trigger = getByRole('button')
  const submitted = () => new FormData(trigger.closest('form')!).get('due')
  expect(trigger).toBeEnabled()
  expect(submitted()).toBe('2024-03-01')
  expect(trigger.querySelector('[data-icon="calendar"]')).toBeTruthy()
  setIcon(false)
  setMin('2024-03-02')
  flush()
  expect(trigger.querySelector('svg')).toBeNull()
  expect(trigger).toBeDisabled()
  expect(submitted()).toBeNull()
  setMax('bad')
  flush()
  expect(trigger).toBeEnabled()
  expect(submitted()).toBe('')
  setMin('')
  setMax('2024-02-29')
  flush()
  expect(submitted()).toBe('')
  setMax('2024-02-30')
  flush()
  expect(submitted()).toBe('2024-03-01')
})

test('DatePicker separates the numeric caption from its accessible name and clear action', () => {
  const [value, set] = createSignal('2024-01-31')
  const { getByRole, queryByRole } = render(() => (
    <form>
      <DatePicker clearable label="Due" value={value()} name="due" onValueChange={set} />
    </form>
  ))
  const trigger = getByRole('button', { name: 'Due, January 31, 2024' })
  expect(trigger).toHaveTextContent('01/31/24')
  const clear = getByRole('button', { name: 'Clear Due' })
  expect(trigger).not.toContainElement(clear)
  clear.click()
  flush()
  expect(trigger).toHaveFocus()
  expect(trigger).toHaveTextContent('Select date')
  expect(new FormData(trigger.closest('form')!).get('due')).toBe('')
  expect(queryByRole('button', { name: 'Clear Due' })).toBeNull()
})
