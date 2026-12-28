import { render } from '@solidjs/testing-library'
import { createSignal, flush, Show } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { Dialog, Menu } from './index'
import { createOverlay } from './overlay'

test('Closed overlays leave only the menu trigger mounted', () => {
  const child = vi.fn(() => <input />)
  const { container, getByRole } = render(() => (
    <>
      <Dialog title="Rename" open={false} onClose={() => {}}>
        {child()}
      </Dialog>
      <Menu label="Actions" items={[{ label: 'Rename', onSelect: () => {} }]} />
    </>
  ))
  expect(child).not.toHaveBeenCalled()
  expect(container.querySelector('dialog, [popover], [role=menuitem]')).toBeNull()
  const trigger = getByRole('button', { name: 'Actions' })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(trigger).not.toHaveAttribute('aria-controls')
})

// jsdom has no native top layer or CSS transitions. Drive the transition's completion manually.
function setup(initial = false) {
  const [open, setOpen] = createSignal(initial)
  const cleanup = vi.fn()
  const show = vi.fn(() => cleanup)
  const hide = vi.fn()
  const animations = vi.fn<() => { transitionProperty: string; finished: Promise<void> }[]>(
    () => [],
  )
  const result = render(() => {
    const overlay = createOverlay<HTMLDivElement>(open, show, hide)
    return (
      <Show when={overlay.mounted()}>
        <div
          ref={(el) => {
            Object.defineProperty(el, 'getAnimations', { value: animations })
            overlay.ref(el)
          }}
        >
          Content
        </div>
      </Show>
    )
  })
  const toggle = (value: boolean) => {
    setOpen(value)
    flush()
  }
  return { ...result, show, hide, cleanup, animations, toggle }
}

test('Wait for exit before removing content, and skip the wait without motion', async () => {
  const { getByText, queryByText, toggle, animations, hide, cleanup } = setup(true)
  const node = getByText('Content')
  const exit = Promise.withResolvers<void>()
  animations.mockReturnValueOnce([{ transitionProperty: 'opacity', finished: exit.promise }])
  toggle(false)
  expect(cleanup).toHaveBeenCalledOnce()
  expect(node).toBeInTheDocument()
  expect(node.inert).toBe(true)
  expect(hide).not.toHaveBeenCalled()
  exit.resolve()
  await vi.waitFor(() => expect(node).not.toBeInTheDocument())
  expect(hide).toHaveBeenCalledOnce()
  toggle(true)
  expect(getByText('Content')).not.toBe(node)
  toggle(false)
  expect(queryByText('Content')).toBeNull()
})

test('Reopening cancels a pending teardown and restores interaction', async () => {
  const { getByText, toggle, animations, hide, show } = setup()
  toggle(true)
  const node = getByText('Content')
  const exit = Promise.withResolvers<void>()
  animations.mockReturnValueOnce([{ transitionProperty: 'opacity', finished: exit.promise }])
  toggle(false)
  toggle(true)
  exit.reject(new Error('Transition interrupted'))
  await new Promise((resolve) => setTimeout(resolve, 0))
  flush()
  expect(hide).not.toHaveBeenCalled()
  expect(show).toHaveBeenCalledTimes(2)
  expect(getByText('Content')).toBe(node)
  expect(node.inert).toBe(false)
})
