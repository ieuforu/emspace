import { fireEvent, render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { Alert } from './Alert'

test('Alert keeps announcement priority independent of its tone', () => {
  const [tone, setTone] = createSignal<'danger' | 'neutral'>()
  const { getByRole } = render(() => <Alert tone={tone()}>File unavailable</Alert>)
  const note = getByRole('note')
  expect(note.querySelector('svg')).toHaveAttribute('data-icon', 'info')
  setTone('danger')
  flush()
  expect(getByRole('note').querySelector('svg')).toHaveAttribute('data-icon', 'warning')
  expect(note.querySelector('svg')).toHaveAttribute('width', '20')
  setTone('neutral')
  flush()
  expect(note.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  expect(note.querySelector('svg')).toHaveAttribute('data-icon', 'info')
})

test('Alert keeps the action mounted while placement changes and accepts a custom or hidden indicator', () => {
  const retry = vi.fn()
  const [compact, setCompact] = createSignal(false)
  const { getByRole, queryByRole } = render(() => (
    <Alert
      role="alert"
      title="Upload failed"
      variant="outline"
      indicator={compact() ? false : <span role="img" aria-label="Offline" />}
      actionsPlacement={compact() ? 'bottom' : 'end'}
      actions={<button onClick={retry}>Retry</button>}
    >
      Connect and try again.
    </Alert>
  ))
  const alert = getByRole('alert')
  expect(alert).toHaveTextContent('Upload failed')
  expect(alert).toHaveTextContent('Connect and try again.')
  expect(getByRole('img', { name: 'Offline' })).toBeInTheDocument()
  const button = getByRole('button', { name: 'Retry' })
  button.focus()
  setCompact(true)
  flush()
  expect(queryByRole('img')).toBeNull()
  expect(alert.querySelector('svg')).toBeNull()
  expect(button).toHaveFocus()
  fireEvent.click(button)
  expect(retry).toHaveBeenCalledTimes(1)
})
