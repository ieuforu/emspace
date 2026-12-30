import { fireEvent, render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { EmptyMessage } from './EmptyMessage'

test('empty results keep the action focused while copy and decoration change', () => {
  const [compact, setCompact] = createSignal(false)
  const clear = vi.fn()
  const { getByRole, getByText, queryByText, queryByRole } = render(() => (
    <EmptyMessage
      title={compact() ? undefined : 'No matches'}
      description="Try a different filter."
      icon={!compact() && <span role="img" aria-label="Search" />}
      actions={
        <button type="button" onClick={clear}>
          Clear filters
        </button>
      }
    />
  ))
  expect(getByText('No matches')).toBeInTheDocument()
  expect(queryByRole('img')).toBeNull()
  expect(getByRole('img', { hidden: true })).toBeInTheDocument()
  expect(queryByRole('status')).toBeNull()
  const button = getByRole('button', { name: 'Clear filters' })
  button.focus()
  setCompact(true)
  flush()
  expect(queryByText('No matches')).toBeNull()
  expect(queryByRole('img', { hidden: true })).toBeNull()
  expect(getByText('Try a different filter.')).toBeInTheDocument()
  expect(button).toHaveFocus()
  fireEvent.click(button)
  expect(clear).toHaveBeenCalledOnce()
})
