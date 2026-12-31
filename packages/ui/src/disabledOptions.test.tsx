import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { flush } from 'solid-js'
import { afterEach, expect, test, vi } from 'vitest'
import CommandContent from './CommandContent'
import { MultiSelect } from './MultiSelect'

afterEach(cleanup)

const options = [
  { value: 'locked', label: 'Locked', disabled: true },
  { value: 'open', label: 'Open' },
]

test.each(['Command', 'MultiSelect'])(
  '%s keeps disabled options visible and commits only an enabled option',
  async (control) => {
    const change = vi.fn()
    render(() =>
      control === 'Command' ? (
        <CommandContent title="Projects" options={options} onSelect={change} />
      ) : (
        <MultiSelect label="Projects" options={options} value={[]} onValueChange={change} />
      ),
    )
    const input = screen.getByRole('combobox', { name: 'Projects' })
    input.focus()
    if (control === 'MultiSelect') {
      fireEvent.keyDown(input, { key: 'ArrowDown' })
      flush()
    }
    // MultiSelect portals its manual popover. jsdom has no top layer.
    const [locked, enabled] = await screen.findAllByRole('option', { hidden: true })
    expect(locked).toHaveTextContent('Locked')
    expect(enabled).toHaveTextContent('Open')
    expect(locked).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(locked)
    flush()
    expect(change).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(input).toHaveAttribute('aria-activedescendant', enabled.id))
    fireEvent.keyDown(input, { key: 'Enter' })
    flush()
    expect(change).toHaveBeenCalledExactlyOnceWith(control === 'Command' ? 'open' : ['open'])
  },
)
