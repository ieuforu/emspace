import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test } from 'vitest'
import { Checkbox } from './Checkbox'

test('a mixed checkbox updates the native property and activates through its label', () => {
  const [mixed, setMixed] = createSignal(true)
  const [checked, setChecked] = createSignal(false)
  let ref: HTMLInputElement | undefined
  const { getByRole, getByText } = render(() => (
    <form>
      <label>
        <Checkbox
          ref={(input) => {
            ref = input
          }}
          name="folders"
          value="all"
          checked={checked()}
          indeterminate={mixed()}
          onChange={(event) => {
            setMixed(false)
            setChecked(event.currentTarget.checked)
          }}
        />
        All folders
      </label>
    </form>
  ))
  const box = getByRole('checkbox', { name: 'All folders' })
  expect(box).toBe(ref)
  expect(box).toBePartiallyChecked()
  expect(box).not.toHaveAttribute('indeterminate')
  const value = () => new FormData(box.closest('form')!).get('folders')
  expect(value()).toBeNull()
  getByText('All folders').click()
  flush()
  expect(box).toBeChecked()
  expect(box).not.toBePartiallyChecked()
  expect(value()).toBe('all')
  setMixed(true)
  flush()
  expect(box).toBePartiallyChecked()
  expect(value()).toBe('all')
  setMixed(false)
  flush()
  expect(box).not.toBePartiallyChecked()
})

test('a disabled mixed checkbox keeps its mark and is omitted from the form', () => {
  const { getByRole } = render(() => (
    <form>
      <Checkbox
        name="folders"
        aria-label="All folders"
        checked
        indeterminate
        disabled
        aria-invalid="true"
      />
    </form>
  ))
  const box = getByRole('checkbox')
  box.click()
  expect(box).toBeDisabled()
  expect(box).toBePartiallyChecked()
  expect(box).toHaveAttribute('aria-invalid', 'true')
  expect(new FormData(box.closest('form')!).has('folders')).toBe(false)
})
