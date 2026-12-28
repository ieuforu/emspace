import { color, motion, radius, shadow, space } from './tokens.stylex'

// CSS-ready expressions, shared with components. Keep var() references intact
// so nested themes and reduced motion resolve at the element that uses them.
export const cssTokens = { color, motion, radius, shadow, space } as const
