import { render } from '@solidjs/testing-library'
import { flush } from 'solid-js'
import { afterEach, expect, test, vi } from 'vitest'
import { breakpoints, breakpointQuery, createBreakpoint } from './breakpoints'

afterEach(() => vi.unstubAllGlobals())

test('viewport queries use inclusive CSS pixel thresholds', () => {
  expect(breakpoints).toEqual({ xs: 380, sm: 576, md: 768, lg: 1024, xl: 1280, '2xl': 1536 })
  expect(breakpointQuery('2xl')).toBe('(min-width: 1536px)')
})

function Example() {
  const wide = createBreakpoint('md')
  return <output>{wide() ? 'wide' : 'narrow'}</output>
}

test('a breakpoint follows its media query and releases its listener on unmount', () => {
  const media = Object.assign(new EventTarget(), { matches: true })
  const subscribe = vi.spyOn(media, 'addEventListener')
  const unsubscribe = vi.spyOn(media, 'removeEventListener')
  const matchMedia = vi.fn(() => media)
  vi.stubGlobal('matchMedia', matchMedia)
  const { getByRole, unmount } = render(() => <Example />)
  flush()
  const output = getByRole('status')
  expect(matchMedia).toHaveBeenCalledWith('(min-width: 768px)')
  expect(output).toHaveTextContent('wide')
  media.matches = false
  media.dispatchEvent(new Event('change'))
  flush()
  expect(output).toHaveTextContent('narrow')
  unmount()
  expect(subscribe).toHaveBeenCalledOnce()
  expect(unsubscribe).toHaveBeenCalledWith('change', subscribe.mock.calls[0][1])
})

test('without matchMedia the narrow default stays usable', () => {
  vi.stubGlobal('matchMedia', undefined)
  const { getByRole, unmount } = render(() => <Example />)
  expect(getByRole('status')).toHaveTextContent('narrow')
  unmount()
})
