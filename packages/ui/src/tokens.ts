// Reference values are in CSS pixels at a 16px root, milliseconds and em.
// Exposed as plain data for designers, documentation and non-DOM renderers.
export const typeScale = {
  micro: { size: 11, lineHeight: 16, weight: 500, tracking: 0 },
  caption: { size: 12, lineHeight: 18, weight: 400, tracking: 0 },
  secondary: { size: 13, lineHeight: 18, weight: 400, tracking: 0 },
  'body-sm': { size: 14, lineHeight: 20, weight: 400, tracking: 0 },
  body: { size: 15, lineHeight: 22, weight: 400, tracking: 0 },
  'body-lg': { size: 16, lineHeight: 24, weight: 400, tracking: 0 },
  'heading-sm': { size: 18, lineHeight: 26, weight: 600, tracking: 0 },
  heading: { size: 20, lineHeight: 26, weight: 600, tracking: 0 },
  title: { size: 24, lineHeight: 28, weight: 600, tracking: 0 },
  'display-sm': { size: 32, lineHeight: 38, weight: 600, tracking: -0.035 },
  display: { size: 44, lineHeight: 50, weight: 600, tracking: -0.04 },
  hero: { size: 64, lineHeight: 68, weight: 600, tracking: -0.045 },
} as const

export type TypeRole = keyof typeof typeScale
// Reference metrics for data-ui-prose and the language-sensitive display roles.
export const readingScale = {
  latin: { width: 62, unit: 'ch', leading: 1.6 },
  cjk: { width: 38, unit: 'ic', leading: 1.75, displayLeading: 1.25 },
} as const

export const spaceScale = [2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128] as const
export const radiusScale = [0, 4, 6, 9, 13, 18, 24, 999] as const
export const densityScale = {
  compact: { height: 30, row: 36, padding: 10, body: 13 },
  default: { height: 36, row: 46, padding: 14, body: 14 },
  comfortable: { height: 44, row: 56, padding: 18, body: 15 },
} as const
export const motionScale = {
  press: 80,
  feedback: 120,
  tooltip: 140,
  menu: 160,
  move: 200,
  dialog: 240,
  drawer: 300,
} as const

// The studio exports panel, stroke and scrim separately under surfaces.
export const colorRoles = {
  page: '--ui-bg',
  surface: '--ui-surface',
  raised: '--ui-raised',
  line: '--ui-line',
  edge: '--ui-edge',
  text: '--ui-text',
  muted: '--ui-muted',
  accent: '--ui-accent',
  hover: '--ui-hover',
  active: '--ui-active',
  onAccent: '--ui-on-accent',
  tint: '--ui-tint',
  info: '--ui-info',
  infoTint: '--ui-info-tint',
  warning: '--ui-warning',
  warningTint: '--ui-warning-tint',
  disabled: '--ui-disabled',
  success: '--ui-success',
  successTint: '--ui-success-tint',
  danger: '--ui-danger',
  dangerTint: '--ui-danger-tint',
} as const
export type ThemeOptions = {
  scheme?: 'light' | 'dark'
  accent?: 'ink' | 'blue' | 'jade' | 'ember'
  density?: keyof typeof densityScale
  material?: 'flat' | 'subtle' | 'tactile' | 'translucent'
  radius?: 'sharp' | 'default' | 'round'
  font?: 'sans' | 'serif' | 'mono'
}
