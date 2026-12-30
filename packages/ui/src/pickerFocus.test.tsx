import { render } from '@solidjs/testing-library'
import { expect, test } from 'vitest'
import { Checkbox } from './Checkbox'
import { Slider } from './Slider'
import { Switch } from './Switch'
import { Radio } from './Radio'
import { Select } from './Select'

test('the pointer marker follows labels and clears before keyboard navigation', () => {
  const { getByText, getByRole } = render(() => (
    <>
      <label>
        <Checkbox /> <span>All</span>
      </label>
      <Radio aria-label="Daily" />
      <Switch aria-label="Mute" />
      <Slider aria-label="Volume" />
      <Select aria-label="Access">
        <option>Read</option>
      </Select>
    </>
  ))
  const press = (node: Element) =>
    node.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
  const box = getByRole('checkbox')
  press(getByText('All'))
  expect(box).toHaveAttribute('data-pointer-picker')
  for (const role of ['slider', 'radio', 'switch', 'combobox', 'checkbox']) {
    const node = getByRole(role)
    press(node)
    expect(node).toHaveAttribute('data-pointer-picker')
    if (node !== box) expect(box).not.toHaveAttribute('data-pointer-picker')
    node.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    expect(node).not.toHaveAttribute('data-pointer-picker')
  }
})
