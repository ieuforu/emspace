import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test } from 'vitest'
import { Badge } from './Badge'

test('Badge updates the decorative dot and styling without replacing its status', () => {
  const [done, finish] = createSignal(false)
  const { getByRole } = render(() => (
    <Badge
      role="status"
      tone="success"
      size={done() ? 'sm' : 'lg'}
      pill={done()}
      align="text"
      variant={done() ? 'solid' : 'outline'}
      dot={!done()}
    >
      {done() ? 'Complete' : 'Pending'}
    </Badge>
  ))
  const status = getByRole('status')
  expect(status.querySelector('[aria-hidden=true]')).toBeTruthy()
  for (const attr of ['size', 'align', 'pill', 'dot', 'tone', 'variant'])
    expect(status).not.toHaveAttribute(attr)
  finish(true)
  flush()
  expect(getByRole('status')).toBe(status)
  expect(status).toHaveTextContent('Complete')
  expect(status.querySelector('[aria-hidden=true]')).toBeNull()
})
