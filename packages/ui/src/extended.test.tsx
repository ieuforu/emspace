import { render } from '@solidjs/testing-library'
import { expect, test, vi } from 'vitest'
import { createSignal, flush } from 'solid-js'
import {
  Field,
  Input,
  Icon,
  IconButton,
  Avatar,
  Progress,
  Slider,
  Table,
  Tabs,
  Text,
} from './index'
import { addDays, calendarDays, moveMonth } from './calendar'

test('Calendar handles leap days, year boundaries and Sunday starts', () => {
  expect(moveMonth('2024-01-31', 1)).toBe('2024-02-29')
  expect(moveMonth('2024-02-29', 12)).toBe('2025-02-28')
  expect(moveMonth('2025-01-31', -1)).toBe('2024-12-31')
  expect(addDays('2024-12-31', 1)).toBe('2025-01-01')
  const days = calendarDays('2024-03-05')
  expect(days).toHaveLength(42)
  expect(days[0]).toBe('2024-02-25')
  expect(days.at(-1)).toBe('2024-04-06')
  expect(calendarDays('2024-09-25')[0]).toBe('2024-09-01')
})
test('Lazy tabs only render visited panels and retain them', () => {
  const content = vi.fn(() => <input aria-label="Notes" />)
  const { getByRole } = render(() => (
    <Tabs
      lazy
      label="Demo"
      items={[
        { label: 'First', value: 'a', panel: () => null },
        { label: 'Notes', value: 'b', panel: content },
      ]}
    />
  ))
  expect(content).not.toHaveBeenCalled()
  const visit = (name: string) => {
    getByRole('tab', { name }).click()
    flush()
  }
  visit('Notes')
  const field = getByRole('textbox')
  visit('First')
  visit('Notes')
  expect(getByRole('textbox')).toBe(field)
  expect(content).toHaveBeenCalledOnce()
})
test('Sortable headers preserve the input and report direction, including after filtering', () => {
  const rows = Object.freeze([3, 1, 2])
  const [data, setData] = createSignal<readonly number[]>(rows)
  const { getByRole, getAllByRole, getByText } = render(() => (
    <Table
      label="Numbers"
      rows={data()}
      columns={[
        { label: 'Number', numeric: true, cell: (n) => String(n), compare: (a, b) => a - b },
      ]}
    />
  ))
  const values = () => getAllByRole('cell').map((c) => c.textContent)
  getByRole('button').click()
  flush()
  expect(values()).toEqual(['1', '2', '3'])
  expect(getByRole('columnheader')).toHaveAttribute('aria-sort', 'ascending')
  getByRole('button').click()
  flush()
  expect(values()).toEqual(['3', '2', '1'])
  setData([])
  flush()
  expect(getByText('No results')).toBeInTheDocument()
  setData([2, 7])
  flush()
  expect(values()).toEqual(['7', '2'])
})
test('Progress clamps its announced value and Slider keeps native form semantics', () => {
  const { getByRole } = render(() => (
    <form>
      <Slider aria-label="Level" name="level" value={7} max={10} />
      <Progress label="Upload" value={150} />
    </form>
  ))
  expect(getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
  expect(new FormData(getByRole('slider').closest('form')!).get('level')).toBe('7')
})
test('Avatar falls back to initials if an image fails', () => {
  const { container, getByRole } = render(() => <Avatar name="Maya Chen" src="/missing.jpg" />)
  container.querySelector('img')!.dispatchEvent(new Event('error'))
  flush()
  expect(getByRole('img', { name: 'Maya Chen' })).toHaveTextContent('MC')
})

test('Field retains its control and connects the label, message and disabled state', () => {
  const [error, setError] = createSignal('')
  const [disabled, setDisabled] = createSignal(false)
  const { getByLabelText } = render(() => (
    <Field label="Account" description="Private" error={error()} disabled={disabled()} required>
      {(attrs) => <Input {...attrs} />}
    </Field>
  ))
  const input = getByLabelText('Account')
  expect(input).toBeRequired()
  expect(input).toHaveAccessibleDescription('Private')
  input.focus()
  setError('Already taken')
  flush()
  expect(input).toHaveFocus()
  expect(input).toHaveAccessibleDescription('Already taken')
  expect(input).toHaveAttribute('aria-invalid', 'true')
  expect(input.closest('[data-invalid]')).not.toBeNull()
  setDisabled(true)
  flush()
  expect(input).toBeDisabled()
  expect(input).toHaveAccessibleDescription('Private')
  expect(input).toHaveAttribute('aria-invalid', 'false')
})
test('Fields generate distinct IDs and do not point to missing descriptions', () => {
  const { getByLabelText } = render(() => (
    <>
      <Field label="First">{(attrs) => <Input {...attrs} />}</Field>
      <Field label="Last">{(attrs) => <Input {...attrs} />}</Field>
    </>
  ))
  const first = getByLabelText('First')
  expect(first.id).not.toBe(getByLabelText('Last').id)
  expect(first).not.toHaveAttribute('aria-describedby')
})
test('Decorative icons are ignored and icon buttons have a single accessible name', () => {
  const click = vi.fn()
  const { getByRole, getAllByRole } = render(() => (
    <>
      <Icon name="check" label="Completed" />
      <IconButton icon="close" label="Close" onClick={click} />
    </>
  ))
  expect(getAllByRole('img')).toHaveLength(1)
  expect(getByRole('img')).toHaveAccessibleName('Completed')
  const button = getByRole('button', { name: 'Close' })
  expect(button).toHaveAttribute('type', 'button')
  button.click()
  expect(click).toHaveBeenCalledOnce()
})

test('Numeric and icon weight choices update without leaking component props', () => {
  const [compact, setCompact] = createSignal(false)
  const { getByText, getByRole } = render(() => (
    <>
      <Text lang="zh-CN" numeric={compact() ? 'tabular' : 'proportional'}>
        ¥109.00
      </Text>
      <Icon
        name="calendar"
        label="Calendar"
        size={compact() ? 16 : 24}
        weight={compact() ? 'bold' : 'regular'}
      />
    </>
  ))
  const amount = getByText('¥109.00')
  const label = getByRole('img', { name: 'Calendar' })
  const before = amount.className
  expect(label).toHaveAttribute('stroke-width', '1.5')
  setCompact(true)
  flush()
  expect(getByText('¥109.00')).toBe(amount)
  expect(amount).toHaveAttribute('lang', 'zh-CN')
  expect(amount.className).not.toBe(before)
  expect(amount).not.toHaveAttribute('numeric')
  expect(label).not.toHaveAttribute('weight')
  expect(label).toHaveAttribute('stroke-width', '2.5')
})

test('Avatar initials retain full graphemes, including accents and emoji modifiers', () => {
  const { getByRole } = render(() => <Avatar name={'e\u0301lise 👩🏽‍🔬'} />)
  expect(getByRole('img').textContent).toBe('E\u0301👩🏽‍🔬')
})

test('Progress respects fractional units and reports the supplied description', () => {
  const [limit, change] = createSignal(0.5)
  const { getByRole } = render(() => (
    <Progress label="Upload" value={0.25} max={limit()} aria-valuetext="250 of 500 MB" />
  ))
  const bar = getByRole('progressbar')
  expect(bar).toHaveAttribute('aria-valuemax', '0.5')
  expect(bar).toHaveAttribute('aria-valuetext', '250 of 500 MB')
  expect(bar.firstElementChild?.getAttribute('style')).toContain('50%')
  change(Number.NaN)
  flush()
  expect(bar).toHaveAttribute('aria-valuemax', '100')
})

test('Disabled tabs are skipped and all panels are hidden if no tab is available', () => {
  const [locked, lock] = createSignal(false)
  const items = [
    { label: 'First', value: 'a', disabled: true, panel: () => 'Private' },
    {
      label: 'Notes',
      value: 'b',
      get disabled() {
        return locked()
      },
      panel: () => 'Public',
    },
  ]
  const { getByRole, queryByRole, getAllByRole } = render(() => (
    <Tabs label="Demo" items={items} value="a" />
  ))
  expect(getByRole('tab', { name: 'First' })).toBeDisabled()
  expect(getByRole('tabpanel')).toHaveTextContent('Public')
  lock(true)
  flush()
  expect(queryByRole('tabpanel')).toBeNull()
  for (const tab of getAllByRole('tab')) expect(tab.tabIndex).toBe(-1)
  lock(false)
  flush()
  expect(getByRole('tab', { name: 'Notes' })).toHaveAttribute('tabindex', '0')
})
