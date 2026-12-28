import { fireEvent, render } from '@solidjs/testing-library'
import { flush } from 'solid-js'
import { expect, test } from 'vitest'
import { NoteWorkspace } from './NoteWorkspace'

function setup() {
  const view = render(() => <NoteWorkspace />)
  const editor = () => view.getByRole('textbox', { name: 'Note text' }) as HTMLTextAreaElement
  const search = view.getByRole('searchbox', { name: 'Search notes' })
  function input(node: HTMLElement, value: string) {
    fireEvent.input(node, { target: { value } })
    flush()
  }
  function click(name: string) {
    view.getByRole('button', { name }).click()
    flush()
  }
  return { ...view, editor, search, input, click }
}

test('Clearing an empty search restores the selected note and each independent draft', () => {
  const { editor, search, input, click, getByText, getByRole } = setup()
  input(editor(), 'One')
  input(search, ' Research ')
  expect(getByRole('heading', { name: 'Field notes' })).toBeInTheDocument()
  input(editor(), 'Two')
  input(search, 'unknown')
  expect(getByText('No notes found')).toBeInTheDocument()
  click('Clear filters')
  expect(search).toHaveFocus()
  expect(editor()).toHaveValue('One')
  input(search, 'field')
  expect(editor()).toHaveValue('Two')
  fireEvent.keyDown(search, { key: 'Escape', isComposing: true })
  flush()
  expect(search).toHaveValue('field')
  fireEvent.keyDown(search, { key: 'Escape' })
  flush()
  expect(search).toHaveValue('')
})

test('Search and result navigation keep keyboard focus on the current note', () => {
  const { search, input, getByRole } = setup()
  input(search, 'design')
  fireEvent.keyDown(search, { key: 'Enter' })
  flush()
  const first = getByRole('button', { name: /Reading rhythm/ })
  expect(first).toHaveFocus()
  fireEvent.keyDown(first, { key: 'End' })
  flush()
  const last = getByRole('button', { name: /Focus order/ })
  expect(last).toHaveFocus()
  expect(last).toHaveAttribute('aria-current', 'true')
  expect(first).toHaveAttribute('tabindex', '-1')
})

test('Formatting retains the selection, toggles off, and previews only inline marks', () => {
  const { editor, input, click, getByRole } = setup()
  const text = '你好 <i>literal</i>'
  input(editor(), text)
  editor().setSelectionRange(0, 2)
  click('Bold')
  expect(editor()).toHaveFocus()
  expect(editor()).toHaveValue('**你好** <i>literal</i>')
  expect([editor().selectionStart, editor().selectionEnd]).toEqual([2, 4])
  fireEvent.keyDown(editor(), { ctrlKey: true, key: 'b' })
  flush()
  expect(editor()).toHaveValue(text)
  input(editor(), '**_Hello_** `_code_` <i>literal</i>')
  click('Preview')
  const preview = getByRole('region', { name: 'Note preview' })
  expect(preview.querySelector('strong em')).toHaveTextContent('Hello')
  expect(preview.querySelector('code')).toHaveTextContent('_code_')
  expect(preview).toHaveTextContent('<i>literal</i>')
  expect(preview.querySelector('i')).toBeNull()
})

test('Save and revert affect only the active note, including an empty body', () => {
  const { editor, input, click, getByText, queryByRole } = setup()
  input(editor(), '')
  fireEvent.keyDown(editor(), { metaKey: true, key: 's' })
  flush()
  expect(getByText('Saved in preview')).toBeInTheDocument()
  input(editor(), 'More')
  click('Revert')
  expect(editor()).toHaveValue('')
  expect(queryByRole('button', { name: 'Revert' })).toBeNull()
  click('Preview')
  expect(getByText('This note is empty.')).toBeInTheDocument()
})
