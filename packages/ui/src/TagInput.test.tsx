import { fireEvent, render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { TagInput } from './TagInput'

function setup(disabled = false) {
  const change = vi.fn()
  const [tags, setTags] = createSignal(['Red'])
  const { getByRole } = render(() => (
    <form>
      <TagInput
        label="Colors"
        name="colors"
        disabled={disabled}
        maxTags={3}
        value={tags()}
        onValueChange={(values) => {
          change(values)
          setTags(values)
        }}
      />
    </form>
  ))
  const input = getByRole('textbox', { name: 'Colors' }) as HTMLInputElement
  const values = () => new FormData(input.closest('form')!).getAll('colors')
  const key = (key: string) => {
    fireEvent.keyDown(document.activeElement!, { key })
    flush()
  }
  input.focus()
  return { input, change, values, key, getByRole }
}

test('pastes at the selection, deduplicates, and leaves excess tags editable', () => {
  const { input, change, values, getByRole, key } = setup()
  fireEvent.input(input, { target: { value: 'GrXXX' } })
  input.setSelectionRange(2, 5)
  fireEvent.paste(input, { clipboardData: { getData: () => 'een，Red; 白色\nGreen,Blue' } })
  flush()
  expect(change).toHaveBeenCalledTimes(1)
  expect(values()).toEqual(['Red', 'Green', '白色'])
  expect(input).toHaveValue('Blue')
  fireEvent.click(getByRole('button', { name: 'Remove Red' }))
  flush()
  key('Enter')
  expect(values()).toEqual(['Green', '白色', 'Blue'])
  expect(input).toHaveValue('')
})

test('does not intercept IME confirmation and commits trimmed text on a delimiter or blur', () => {
  const { input, change, values, key } = setup()
  fireEvent.compositionStart(input)
  fireEvent.input(input, { target: { value: ' 蓝色 ' } })
  key('Enter')
  fireEvent.compositionEnd(input)
  fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })
  expect(change).not.toHaveBeenCalled()
  key(',')
  expect(values()).toEqual(['Red', '蓝色'])
  fireEvent.input(input, { target: { value: 'Light green' } })
  fireEvent.blur(input)
  flush()
  expect(values()).toEqual(['Red', '蓝色', 'Light green'])
})

test('backspace focuses a removable tag first, arrows navigate, escape returns to editing', () => {
  const { input, values, key, getByRole } = setup()
  fireEvent.input(input, { target: { value: 'Blue' } })
  key('Enter')
  key('Backspace')
  expect(getByRole('button', { name: 'Remove Blue' })).toHaveFocus()
  key('ArrowLeft')
  expect(getByRole('button', { name: 'Remove Red' })).toHaveFocus()
  key('Escape')
  expect(input).toHaveFocus()
  key('Backspace')
  key('Backspace')
  expect(values()).toEqual(['Red'])
  expect(input).toHaveFocus()
})

test('disabled tags are not editable or submitted', () => {
  const { input, values, change, getByRole } = setup(true)
  expect(input).toBeDisabled()
  expect(getByRole('button', { name: 'Remove Red' })).toBeDisabled()
  fireEvent.paste(input, { clipboardData: { getData: () => 'A,B' } })
  expect(change).not.toHaveBeenCalled()
  expect(values()).toEqual([])
})

test('pressing a tag focuses its remove button without deleting it', () => {
  const { input, getByRole, values, key } = setup()
  const tag = input.closest('[data-tag-input]')!.querySelector('[title="Red"]')!
  fireEvent.mouseDown(tag)
  expect(getByRole('button', { name: 'Remove Red' })).toHaveFocus()
  expect(values()).toEqual(['Red'])
  key('Escape')
  expect(input).toHaveFocus()
})
