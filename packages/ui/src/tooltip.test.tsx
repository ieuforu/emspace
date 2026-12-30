import { fireEvent, render } from '@solidjs/testing-library'
import { afterEach, expect, test, vi } from 'vitest'
import { Tooltip, TooltipGroup } from './index'

function Item(props: { name: string }) {
  return (
    <Tooltip text={props.name}>
      {(id) => <button aria-describedby={id}>{props.name}</button>}
    </Tooltip>
  )
}

function setup() {
  vi.useFakeTimers()
  const { container, unmount } = render(() => (
    <>
      <TooltipGroup>
        <Item name="Bold" />
        <Item name="Italic" />
      </TooltipGroup>
      <TooltipGroup>
        <Item name="Copy" />
      </TooltipGroup>
      <Item name="Save" />
    </>
  ))
  // jsdom has no layout or top layer. Track open popovers separately from opacity.
  const items = Array.from(container.querySelectorAll('button'), (button) => {
    const anchor = button.parentElement!
    const tip = anchor.querySelector<HTMLElement>('[role=tooltip]')!
    let open = false
    Object.defineProperty(anchor, 'getClientRects', { value: () => [{}] })
    Object.assign(tip, {
      showPopover: () => (open = true),
      hidePopover: () => (open = false),
      matches: (selector: string) => selector === ':popover-open' && open,
    })
    return { button, anchor, tip, open: () => open }
  })
  return { container, unmount, items }
}

afterEach(() => {
  vi.useRealTimers()
})

test('Only the first hover waits, including after the grace period expires', () => {
  const {
    container,
    items: [a, b, c, standalone],
  } = setup()
  expect(container.children).toHaveLength(4)
  fireEvent.pointerEnter(a.anchor)
  vi.advanceTimersByTime(299)
  expect(a.open()).toBe(false)
  vi.advanceTimersByTime(1)
  expect(a.open()).toBe(true)
  expect(a.tip).not.toHaveAttribute('data-instant')
  fireEvent.pointerLeave(a.anchor)
  fireEvent.pointerEnter(b.anchor)
  expect(a.open()).toBe(false)
  expect(b.open()).toBe(true)
  expect(b.tip).toHaveAttribute('data-instant')
  fireEvent.pointerLeave(b.anchor)
  vi.advanceTimersByTime(180)
  expect(b.open()).toBe(false)
  fireEvent.pointerEnter(a.anchor)
  expect(a.open()).toBe(true)
  fireEvent.pointerLeave(a.anchor)
  fireEvent.pointerEnter(c.anchor)
  expect(c.open()).toBe(false)
  fireEvent.pointerLeave(c.anchor)
  fireEvent.pointerEnter(standalone.anchor)
  expect(standalone.open()).toBe(false)
  fireEvent.pointerLeave(standalone.anchor)
  vi.advanceTimersByTime(301)
  fireEvent.pointerEnter(b.anchor)
  expect(b.open()).toBe(false)
  vi.advanceTimersByTime(300)
  expect(b.open()).toBe(true)
  expect(b.tip).not.toHaveAttribute('data-instant')
})

test('Switching during a fade closes the old popover and cancels its pending teardown', async () => {
  const {
    items: [a, b],
  } = setup()
  const exit = Promise.withResolvers<void>()
  Object.defineProperty(a.tip, 'getAnimations', {
    value: () => [{ transitionProperty: 'opacity', finished: exit.promise }],
  })
  fireEvent.pointerEnter(a.anchor)
  vi.advanceTimersByTime(300)
  fireEvent.pointerLeave(a.anchor)
  vi.advanceTimersByTime(130)
  expect(a.open()).toBe(true)
  expect(a.tip).not.toHaveAttribute('data-visible')
  fireEvent.pointerEnter(b.anchor)
  expect(a.open()).toBe(false)
  expect(b.open()).toBe(true)
  fireEvent.pointerLeave(b.anchor)
  fireEvent.pointerEnter(a.anchor)
  exit.resolve()
  await vi.advanceTimersByTimeAsync(1)
  expect(b.open()).toBe(false)
  expect(a.open()).toBe(true)
})

test('Touch skips hover, keyboard focus wins over pending hover, and Escape resets the group', () => {
  const {
    items: [a, b],
    unmount,
  } = setup()
  fireEvent.pointerEnter(a.anchor, { pointerType: 'touch' })
  vi.advanceTimersByTime(310)
  expect(a.open()).toBe(false)
  fireEvent.pointerEnter(a.anchor)
  b.button.focus()
  vi.advanceTimersByTime(310)
  expect(a.open()).toBe(false)
  expect(b.open()).toBe(true)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(b.open()).toBe(false)
  expect(b.button).toHaveFocus()
  fireEvent.pointerEnter(a.anchor)
  expect(a.open()).toBe(false)
  fireEvent.keyDown(document, { key: 'Escape' })
  vi.advanceTimersByTime(310)
  expect(a.open()).toBe(false)
  fireEvent.pointerEnter(a.anchor)
  unmount()
  vi.advanceTimersByTime(310)
  expect(a.open()).toBe(false)
})
