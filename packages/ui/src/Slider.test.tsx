import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test } from 'vitest'
import { Slider } from './Slider'

test('slider updates native tick marks without changing its form value or focus', () => {
  const [marks, setMarks] = createSignal([0, 1, 2, 2, 3, 4])
  const { getByRole } = render(() => (
    <form>
      <Slider
        aria-label="Speed"
        name="speed"
        min={1}
        max={3}
        step={0.5}
        marks={marks()}
        value={1.5}
      />
    </form>
  ))
  const slider = getByRole('slider', { name: 'Speed' }) as HTMLInputElement
  const values = () => Array.from(slider.list!.options, (option) => option.value)
  expect(values()).toEqual(['1', '2', '3'])
  slider.focus()
  setMarks([1.5, 2.5])
  flush()
  expect(values()).toEqual(['1.5', '2.5'])
  setMarks([])
  flush()
  expect(slider.list).toBeNull()
  expect(slider).toHaveFocus()
  expect(new FormData(slider.form!).get('speed')).toBe('1.5')
})

test('an explicit datalist takes precedence', () => {
  const { getByRole, container } = render(() => (
    <>
      <Slider aria-label="Volume" list="levels" marks={[20, 80]} />
      <datalist id="levels">
        <option value="50" />
      </datalist>
    </>
  ))
  expect(getByRole('slider')).toHaveAttribute('list', 'levels')
  expect(container.querySelectorAll('datalist')).toHaveLength(1)
})
