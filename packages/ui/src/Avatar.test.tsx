import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { Avatar } from './Avatar'
import { Icon } from './Icon'

test('Avatar prefers an icon, then a compact count, then complete initials', () => {
  const [icon, setIcon] = createSignal(true)
  const [count, setCount] = createSignal(1234)
  const { getByRole } = render(() => (
    <Avatar
      name="Maya Chen"
      size={48}
      small
      icon={icon() && <Icon name="check" />}
      overflowCount={count()}
    />
  ))
  const avatar = getByRole('img', { name: 'Maya Chen' })
  expect(avatar.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  setIcon(false)
  flush()
  expect(avatar).toHaveTextContent('+1k')
  setCount(0)
  flush()
  expect(avatar).toHaveTextContent('MC')
})

test('each URL gets a fresh portrait, including retries after an error', () => {
  const [src, setSrc] = createSignal('/first.png')
  const { getByRole } = render(() => <Avatar name="Maya Chen" src={src()} />)
  const avatar = getByRole('img')
  const first = avatar.querySelector('img')!
  expect(avatar).toHaveTextContent('MC')
  setSrc('/second.png')
  flush()
  const second = avatar.querySelector('img')!
  expect(second).not.toBe(first)
  first.dispatchEvent(new Event('load'))
  flush()
  expect(avatar).toHaveTextContent('MC')
  second.dispatchEvent(new Event('error'))
  flush()
  expect(avatar.querySelector('img')).toBeNull()
  expect(avatar).toHaveTextContent('MC')
  setSrc('')
  flush()
  setSrc('/second.png')
  flush()
  avatar.querySelector('img')!.dispatchEvent(new Event('load'))
  flush()
  expect(avatar).toHaveTextContent(/^$/)
  setSrc('/third.png')
  flush()
  expect(avatar).toHaveTextContent('MC')
})

test.each([0, 100])('handles images completed before hydration with natural width %i', (width) => {
  const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
  const naturalWidth = vi
    .spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get')
    .mockReturnValue(width)
  try {
    const { container, queryByRole } = render(() => (
      <Avatar name="Maya Chen" decorative src="/cached.png" />
    ))
    flush()
    expect(queryByRole('img')).toBeNull()
    expect(container.querySelector('span')).toHaveAttribute('aria-hidden', 'true')
    expect(container.textContent).toBe(width ? '' : 'MC')
    expect(Boolean(container.querySelector('img'))).toBe(Boolean(width))
  } finally {
    complete.mockRestore()
    naturalWidth.mockRestore()
  }
})
