import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import { Button, ButtonLink } from './index'

test('ButtonLink uses the button geometry and keeps native anchor attributes', () => {
  const [wide, setWide] = createSignal(false)
  let anchor: HTMLAnchorElement | undefined
  const { getByRole, container } = render(() => (
    <>
      <Button tone="outline" size="lg" pill={false} block={wide()} opticallyAlign="start">
        Open
      </Button>
      <ButtonLink
        tone="outline"
        size="lg"
        pill={false}
        block={wide()}
        opticallyAlign="start"
        href="guide.pdf"
        download="guide.pdf"
        ref={(el) => {
          anchor = el
        }}
      >
        Open
      </ButtonLink>
    </>
  ))
  const link = getByRole('link')
  expect(link).toBe(anchor)
  expect(link.tagName).toBe('A')
  expect(link).toHaveAttribute('href', 'guide.pdf')
  expect(link).toHaveAttribute('download', 'guide.pdf')
  expect(link).not.toHaveAttribute('target')
  expect(link).not.toHaveAttribute('rel')
  expect(link.className).toBe(getByRole('button').className)
  const original = link.className
  setWide(true)
  flush()
  expect(link.className).not.toBe(original)
  expect(link.className).toBe(getByRole('button').className)
  expect(
    container.querySelector('[tone],[size],[pill],[block],[opticallyalign],[external]'),
  ).toBeNull()
})

test('new tabs keep user rel tokens and cannot opt back into opener access', () => {
  const { getByText } = render(() => (
    <>
      <ButtonLink href="https://example.org" external rel="nofollow noopener">
        External
      </ButtonLink>
      <ButtonLink href="/preview" target="_BLANK" rel="Opener author">
        Preview
      </ButtonLink>
      <ButtonLink href="/page" external target="_self" rel="next">
        Next
      </ButtonLink>
    </>
  ))
  expect(getByText('External')).toHaveAttribute('target', '_blank')
  expect(getByText('External')).toHaveAttribute('rel', 'nofollow noopener noreferrer')
  expect(getByText('Preview')).toHaveAttribute('rel', 'author noopener noreferrer')
  expect(getByText('Next')).toHaveAttribute('target', '_self')
  expect(getByText('Next')).toHaveAttribute('rel', 'next')
})

test('disabled links have no destination, focus target or click side effects', () => {
  const [disabled, setDisabled] = createSignal(true)
  const click = vi.fn((_: string, event: MouseEvent) => event.preventDefault())
  const aux = vi.fn((event: PointerEvent) => event.preventDefault())
  const { getByRole } = render(() => (
    <ButtonLink
      href="#info"
      external
      disabled={disabled()}
      tabindex={0}
      onClick={[click, 'link']}
      onAuxClick={aux}
    >
      Details
    </ButtonLink>
  ))
  const link = getByRole('link')
  expect(link).toHaveAttribute('aria-disabled', 'true')
  for (const name of ['href', 'target', 'rel', 'tabindex', 'disabled'])
    expect(link).not.toHaveAttribute(name)
  link.focus()
  expect(link).not.toHaveFocus()
  const event = new MouseEvent('click', { bubbles: true, cancelable: true })
  link.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(true)
  link.dispatchEvent(new PointerEvent('auxclick', { bubbles: true, button: 1 }))
  expect(click).not.toHaveBeenCalled()
  expect(aux).not.toHaveBeenCalled()
  setDisabled(false)
  flush()
  expect(link).not.toHaveAttribute('aria-disabled')
  expect(link).toHaveAttribute('tabindex', '0')
  expect(link).toHaveAttribute('href', '#info')
  expect(link).toHaveAttribute('target', '_blank')
  link.click()
  link.dispatchEvent(new PointerEvent('auxclick', { bubbles: true, button: 1 }))
  expect(click).toHaveBeenCalledWith('link', expect.any(MouseEvent))
  expect(aux).toHaveBeenCalledOnce()
})
