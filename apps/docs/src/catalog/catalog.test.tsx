import { fireEvent, render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test } from 'vitest'
import { catalog, Specimen } from './index'

test('every entry renders an example, a prop reference and editable source', () => {
  const [name, choose] = createSignal<string>(catalog[0].name)
  const { container } = render(() => <Specimen name={name()} />)
  const source = () => container.querySelector('.cat-code code')?.textContent
  expect(new Set(catalog.map((item) => item.name)).size).toBe(catalog.length)
  for (const item of catalog) {
    choose(item.name)
    flush()
    expect(source()).toContain('<' + item.name)
    expect(container.querySelector('table[aria-label="' + item.name + ' properties"]')).toBeTruthy()
    const settings = container.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
      '.cat-settings input, .cat-settings select',
    )
    expect(settings.length).toBeGreaterThan(0)
    for (const control of settings) {
      const original = source()
      if (control instanceof HTMLSelectElement) {
        fireEvent.change(control, {
          target: { value: control.options[control.options.length - 1].value },
        })
      } else if (control.type === 'range') {
        fireEvent.input(control, { target: { value: control.max } })
      } else {
        control.click()
      }
      flush()
      expect(source(), item.name + ' · ' + control.closest('label')?.textContent).not.toBe(original)
    }
  }
})

test('reset restores both local example state and settings', () => {
  const { getByRole, container } = render(() => <Specimen name="Button" />)
  const original = container.querySelector('.cat-code code')?.textContent
  getByRole('button', { name: 'Follow' }).click()
  flush()
  getByRole('switch', { name: 'Disabled' }).click()
  flush()
  expect(getByRole('button', { name: 'Following' })).toBeDisabled()
  getByRole('button', { name: 'Reset' }).click()
  flush()
  expect(getByRole('button', { name: 'Follow' })).toBeEnabled()
  expect(container.querySelector('.cat-code code')?.textContent).toBe(original)
})

test('changing the example input type never reveals a previous password', () => {
  const { getByRole, getByLabelText } = render(() => <Specimen name="Input" />)
  const type = getByRole('combobox', { name: 'Type' })
  fireEvent.change(type, { target: { value: 'password' } })
  flush()
  const password = getByLabelText('Password')
  fireEvent.input(password, { target: { value: 'example' } })
  getByRole('switch', { name: 'Invalid' }).click()
  flush()
  expect(getByLabelText('Password')).toHaveValue('example')
  fireEvent.change(type, { target: { value: 'text' } })
  flush()
  expect(getByLabelText('Full name')).toHaveValue('')
})

test('input clears the live value and never includes user text in copied code', () => {
  const { getByRole, getByLabelText, container } = render(() => <Specimen name="Input" />)
  const email = getByLabelText('Email address')
  fireEvent.input(email, { target: { value: 'private@example.com' } })
  flush()
  expect(container.querySelector('.cat-code code')).not.toHaveTextContent('private@example.com')
  getByRole('button', { name: 'Clear' }).click()
  flush()
  expect(email).toHaveValue('')
  expect(email).toHaveFocus()
})

test('tag preview updates a single counter and reset restores the documented example', () => {
  const { getByRole, getAllByText, getByLabelText } = render(() => <Specimen name="TagInput" />)
  const keywords = getByLabelText('Keywords')
  fireEvent.input(keywords, { target: { value: 'Color' } })
  fireEvent.keyDown(keywords, { key: 'Enter' })
  flush()
  expect(getAllByText('3 / 5')).toHaveLength(1)
  getByRole('button', { name: 'Reset' }).click()
  flush()
  expect(getAllByText('2 / 5')).toHaveLength(1)
})
