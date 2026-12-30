import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test } from 'vitest'
import { Combobox } from './Combobox'
import { MultiSelect } from './MultiSelect'

const options = [
  { value: 'design', label: 'Design' },
  { value: 'research', label: 'Research' },
]

test('clearing a selection resets the visible label and submitted value, then returns focus', () => {
  const [value, setValue] = createSignal('design')
  const { getByRole, queryByRole } = render(() => (
    <form>
      <Combobox
        label="Team"
        name="team"
        options={options}
        value={value()}
        onValueChange={setValue}
        clearable
        clearLabel="Reset team"
      />
    </form>
  ))
  const field = getByRole('combobox')
  const clear = getByRole('button', { name: 'Reset team' })
  expect(field).toHaveValue('Design')
  clear.focus()
  clear.click()
  flush()
  expect(field).toHaveFocus()
  expect(field).toHaveValue('')
  expect(queryByRole('button')).toBeNull()
  expect(new FormData(field.closest('form')!).get('team')).toBe('')
})

test('clearing a multi-selection removes every submitted value without touching disabled fields', () => {
  const [values, setValues] = createSignal(['design', 'research'])
  const [disabled, setDisabled] = createSignal(true)
  const { getByRole, queryByRole } = render(() => (
    <form>
      <MultiSelect
        label="Teams"
        name="teams"
        value={values()}
        options={options}
        onValueChange={setValues}
        disabled={disabled()}
        clearable
      />
    </form>
  ))
  const field = getByRole('combobox')
  const data = () => new FormData(field.closest('form')!).getAll('teams')
  expect(queryByRole('button', { name: 'Clear Teams' })).toBeNull()
  setDisabled(false)
  flush()
  expect(data()).toEqual(['design', 'research'])
  getByRole('button', { name: 'Clear Teams' }).click()
  flush()
  expect(data()).toEqual([])
  expect(queryByRole('button', { name: 'Clear Teams' })).toBeNull()
})
