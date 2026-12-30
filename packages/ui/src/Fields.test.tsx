import { fireEvent, render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { Input } from './Input'
import { Textarea } from './Textarea'
import { TextLink } from './TextLink'

test('plain input stays native and forwards ref, name and focus', () => {
  let ref: HTMLInputElement | undefined
  const { getByRole } = render(() => (
    <form>
      <Input
        ref={(node) => {
          ref = node
        }}
        type="email"
        name="email"
        aria-label="Email"
      />
    </form>
  ))
  const field = getByRole('textbox', { name: 'Email' })
  expect(field).toBe(ref)
  expect(field.parentElement?.tagName).toBe('FORM')
  expect(field).toHaveAttribute('name', 'email')
  expect(field).toHaveAttribute('data-focus-ring', 'single')
})

test('clearing a controlled input retains the editor, focus and form binding', () => {
  const [value, setValue] = createSignal('starter')
  const onSubmit = vi.fn()
  const { getByRole, queryByRole, getByText } = render(() => (
    <form onSubmit={onSubmit}>
      <Input
        type="search"
        aria-label="Search"
        name="q"
        startAdornment="Find"
        endAdornment={value() && '⌘K'}
        value={value()}
        clearLabel="Clear query"
        onClear={() => setValue('')}
      />
    </form>
  ))
  const field = getByRole('searchbox', { name: 'Search' })
  expect(getByText('Find')).toBeTruthy()
  expect(getByText('⌘K')).toBeTruthy()
  const clear = getByRole('button', { name: 'Clear query' })
  clear.focus()
  clear.click()
  flush()
  expect(queryByRole('button')).toBeNull()
  expect(getByRole('searchbox')).toBe(field)
  expect(field).toHaveFocus()
  expect(new FormData(field.closest('form')!).get('q')).toBe('')
  expect(onSubmit).not.toHaveBeenCalled()
  setValue('next')
  flush()
  expect(getByRole('button')).toHaveAccessibleName('Clear query')
})

test('clear action is only presented on editable fields, including zero', () => {
  const [disabled, setDisabled] = createSignal(true)
  const [locked, setLocked] = createSignal(true)
  const { getByRole, queryByRole } = render(() => (
    <Input type="number" value={0} readonly={locked()} disabled={disabled()} onClear={vi.fn()} />
  ))
  expect(queryByRole('button')).toBeNull()
  setDisabled(false)
  flush()
  expect(queryByRole('button')).toBeNull()
  setLocked(false)
  flush()
  expect(getByRole('button')).toHaveAccessibleName('Clear')
})

test('Textarea keeps native rows, selection and form attributes when changing autoResize', () => {
  const [auto, setAuto] = createSignal(false)
  const { getByRole } = render(() => (
    <Textarea name="notes" rows={3} maxRows={2} autoResize={auto()} value="draft" />
  ))
  const area = getByRole('textbox') as HTMLTextAreaElement
  area.setSelectionRange(1, 3)
  setAuto(true)
  flush()
  expect(area.rows).toBe(3)
  expect(area.name).toBe('notes')
  expect(area.selectionStart).toBe(1)
  expect(area.selectionEnd).toBe(3)
  expect(area).not.toHaveAttribute('maxrows')
  expect(area).not.toHaveAttribute('autoresize')
})

test('TextLink keeps native link semantics and protects new tabs', () => {
  const { getByRole } = render(() => (
    <TextLink href="/docs" target="_blank" rel="opener author" primary underline>
      Docs
    </TextLink>
  ))
  const link = getByRole('link', { name: 'Docs' })
  expect(link).toHaveAttribute('href', '/docs')
  expect(link).toHaveAttribute('rel', 'author noopener noreferrer')
  expect(link).not.toHaveAttribute('primary')
  expect(link).not.toHaveAttribute('underline')
})

test('input gutters select text edges without intercepting nested buttons', () => {
  const { getByRole, getByText } = render(() => (
    <Input
      aria-label="City"
      value="New York"
      startAdornment={<span>From</span>}
      endAdornment={<button type="button">More</button>}
    />
  ))
  const input = getByRole('textbox') as HTMLInputElement
  const gutter = getByText('From')
  fireEvent.mouseDown(gutter, { clientX: -1, detail: 2 })
  expect(input).toHaveFocus()
  expect([input.selectionStart, input.selectionEnd]).toEqual([0, 3])
  fireEvent.mouseDown(gutter, { clientX: -1, detail: 3 })
  expect([input.selectionStart, input.selectionEnd]).toEqual([0, 8])
  input.blur()
  fireEvent.mouseDown(getByRole('button'))
  expect(input).not.toHaveFocus()
})
