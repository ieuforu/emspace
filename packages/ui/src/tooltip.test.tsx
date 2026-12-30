import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { afterEach, expect, test, vi } from 'vitest'
import { createSignal, flush } from 'solid-js'
import { Tooltip, TooltipGroup } from './Tooltip'

function Item(props: { name: string; disabled?: boolean; openDelay?: number }) {
  return (
    <Tooltip text={props.name} disabled={props.disabled} openDelay={props.openDelay}>
      {(id) => <button aria-describedby={id}>{props.name}</button>}
    </Tooltip>
  )
}

function setup(openDelay?: number) {
  const [disabled, setDisabled] = createSignal(false)
  vi.useFakeTimers()
  const { container, unmount } = render(() => (
    <>
      <TooltipGroup>
        <Item name="Bold" disabled={disabled()} openDelay={openDelay} />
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
  return { container, unmount, items, setDisabled }
}

afterEach(() => {
  cleanup()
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

test('A delay override only affects hover. Disabling cancels a pending or visible tip', () => {
  const {
    items: [a],
    setDisabled,
  } = setup(150)
  fireEvent.pointerEnter(a.anchor)
  vi.advanceTimersByTime(149)
  expect(a.open()).toBe(false)
  setDisabled(true)
  flush()
  vi.advanceTimersByTime(300)
  expect(a.open()).toBe(false)
  fireEvent.pointerEnter(a.anchor)
  vi.advanceTimersByTime(300)
  expect(a.open()).toBe(false)
  setDisabled(false)
  flush()
  fireEvent.pointerEnter(a.anchor)
  vi.advanceTimersByTime(150)
  expect(a.open()).toBe(true)
  setDisabled(true)
  flush()
  expect(a.open()).toBe(false)
  expect(a.tip).toHaveTextContent('')
  setDisabled(false)
  flush()
  a.button.focus()
  expect(a.open()).toBe(true)
})

test('Only a visible tooltip consumes Escape before a parent popup, outside composition', () => {
  const {
    items: [a],
    container,
  } = setup(0)
  const outer = vi.fn()
  container.addEventListener('keydown', outer)
  fireEvent.pointerEnter(a.anchor)
  expect(a.open()).toBe(true)
  fireEvent.keyDown(a.button, { key: 'Escape', isComposing: true })
  expect(a.open()).toBe(true)
  outer.mockClear()
  fireEvent.keyDown(a.button, { key: 'Escape' })
  expect(a.open()).toBe(false)
  expect(outer).not.toHaveBeenCalled()
  fireEvent.keyDown(a.button, { key: 'Escape' })
  expect(outer).toHaveBeenCalledOnce()
})
