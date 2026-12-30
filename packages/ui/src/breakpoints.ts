import { createSignal, onSettled } from 'solid-js'

/** Inclusive viewport minimums in CSS pixels. */
export const breakpoints = {
  xs: 380,
  sm: 576,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const

export type Breakpoint = keyof typeof breakpoints

export function breakpointQuery(name: Breakpoint) {
  return `(min-width: ${breakpoints[name]}px)`
}

/** Use for behavior that depends on the viewport. Prefer container queries for component layout. */
export function createBreakpoint(name: Breakpoint): () => boolean {
  // Keep server markup and the initial hydration pass on the same narrow layout.
  const [matches, setMatches] = createSignal(false)
  onSettled(() => {
    const media = globalThis.matchMedia?.(breakpointQuery(name))
    if (!media) return
    const sync = () => setMatches(media.matches)
    media.addEventListener('change', sync)
    sync()
    return () => media.removeEventListener('change', sync)
  })
  return matches
}
