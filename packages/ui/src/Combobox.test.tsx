import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Combobox, type ComboOption } from './Combobox'

// jsdom does not implement the popover top layer.
beforeEach(() => {
  if ('showPopover' in HTMLDivElement.prototype) return
  Object.defineProperty(HTMLDivElement.prototype, 'showPopover', {
    configurable: true,
    value(this: HTMLDivElement) {
      this.removeAttribute('popover')
    },
  })
  return () => {
    Reflect.deleteProperty(HTMLDivElement.prototype, 'showPopover')
  }
})
afterEach(cleanup)

const branches = [
  { value: 'main', label: 'Main' },
  { value: 'beta', label: 'Beta', disabled: true },
  { value: 'release', label: 'Release' },
]

function setup(initial = 'main') {
  const [options, setOptions] = createSignal<ComboOption[]>(branches)
  const [value, setValue] = createSignal(initial)
  const change = vi.fn()
  const { getByRole } = render(() => (
    <form>
      <Combobox
        label="Branch"
        name="branch"
        options={options()}
        value={value()}
        onValueChange={(next) => {
          change(next)
          setValue(next)
        }}
      />
    </form>
  ))
  const input = getByRole('combobox')
  const option = (name: string) => getByRole('option', { name })
  const submitted = () => new FormData(input.closest('form')!).get('branch')
  const key = (key: string) => {
    const allowed = fireEvent.keyDown(input, { key })
    flush()
    return allowed
  }
  input.focus()
  return { input, option, submitted, key, change, setOptions }
}

test('disabled choices stay visible but ignore clicks and are skipped in both directions', () => {
  const { input, option, submitted, key, change } = setup()
  key('ArrowDown')
  const beta = option('Beta')
  expect(beta).toHaveAttribute('aria-disabled', 'true')
  fireEvent.click(beta)
  flush()
  expect(input).toHaveAttribute('aria-expanded', 'true')
  expect(change).not.toHaveBeenCalled()
  key('ArrowDown')
  expect(input).toHaveAttribute('aria-activedescendant', option('Release').id)
  key('ArrowUp')
  expect(input).toHaveAttribute('aria-activedescendant', option('Main').id)
  key('ArrowDown')
  key('Enter')
  expect(change).toHaveBeenCalledOnce()
  expect(submitted()).toBe('release')
})

test('opening an empty field with the arrow keys skips disabled edges', () => {
  const { input, option, key, change, setOptions } = setup('')
  setOptions([
    { value: 'old', label: 'Old', disabled: true },
    ...branches,
    { value: 'next', label: 'Next', disabled: true },
  ])
  flush()
  key('ArrowUp')
  expect(input).toHaveAttribute('aria-activedescendant', option('Release').id)
  key('Escape')
  key('ArrowDown')
  expect(input).toHaveAttribute('aria-activedescendant', option('Main').id)
  expect(change).not.toHaveBeenCalled()
})

test('a search with only disabled matches keeps the draft and consumes Enter', () => {
  const { input, option, submitted, key, change } = setup()
  fireEvent.input(input, { target: { value: 'bet' } })
  flush()
  expect(option('Beta')).toHaveAttribute('aria-disabled', 'true')
  key('ArrowDown')
  expect(input).not.toHaveAttribute('aria-activedescendant')
  expect(key('Enter')).toBe(false)
  expect(change).not.toHaveBeenCalled()
  expect(input).toHaveValue('bet')
  expect(input).toHaveAttribute('aria-expanded', 'true')
  key('Escape')
  expect(input).toHaveValue('Main')
  expect(submitted()).toBe('main')
})

test('disabling the active choice preserves the selection until the next commit', () => {
  const { input, option, submitted, key, change, setOptions } = setup()
  key('ArrowDown')
  setOptions(branches.map((item) => ({ ...item, disabled: true })))
  flush()
  expect(option('Main')).toHaveAttribute('aria-selected', 'true')
  expect(input).not.toHaveAttribute('aria-activedescendant')
  expect(input).toHaveValue('Main')
  expect(submitted()).toBe('main')
  expect(change).not.toHaveBeenCalled()
  setOptions(branches.map((item) => ({ ...item, disabled: item.value !== 'beta' })))
  flush()
  expect(input).toHaveAttribute('aria-activedescendant', option('Beta').id)
  key('Enter')
  expect(change).toHaveBeenCalledExactlyOnceWith('beta')
  expect(submitted()).toBe('beta')
})

test('IME confirmation and Tab leave the current selection intact', () => {
  const { input, key, submitted, change } = setup()
  key('ArrowDown')
  key('ArrowDown')
  for (const flags of [{ isComposing: true }, { keyCode: 229 }]) {
    expect(fireEvent.keyDown(input, { key: 'Enter', ...flags })).toBe(true)
    flush()
    expect(input).toHaveAttribute('aria-expanded', 'true')
  }
  expect(key('Tab')).toBe(true)
  expect(input).not.toHaveAttribute('aria-activedescendant')
  expect(input).not.toHaveAttribute('aria-controls')
  expect(submitted()).toBe('main')
  expect(change).not.toHaveBeenCalled()
})
