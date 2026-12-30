import * as stylex from '@stylexjs/stylex'

// Inline the reference, never the resolved value. A var() alias registered on
// :root would capture the outer theme and miss nested overrides.
export const color = stylex.defineConsts({
  page: 'var(--ui-bg)',
  surface: 'var(--ui-surface)',
  raised: 'var(--ui-raised)',
  line: 'var(--ui-line)',
  edge: 'var(--ui-edge)',
  text: 'var(--ui-text)',
  muted: 'var(--ui-muted)',
  accent: 'var(--ui-accent)',
  hover: 'var(--ui-hover)',
  active: 'var(--ui-active)',
  onAccent: 'var(--ui-on-accent)',
  tint: 'var(--ui-tint)',
  info: 'var(--ui-info)',
  infoTint: 'var(--ui-info-tint)',
  warning: 'var(--ui-warning)',
  warningTint: 'var(--ui-warning-tint)',
  disabled: 'var(--ui-disabled)',
  success: 'var(--ui-success)',
  successTint: 'var(--ui-success-tint)',
  danger: 'var(--ui-danger)',
  dangerTint: 'var(--ui-danger-tint)',
  panel: 'var(--ui-panel)',
  stroke: 'var(--ui-stroke)',
  scrim: 'var(--ui-scrim)',
})

const schemes = stylex.create({ dark: { colorScheme: 'dark' } })
export const darkTheme = schemes.dark

export const space = stylex.defineConsts({
  hair: '0.125rem',
  xs: '0.25rem',
  icon: '0.375rem',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  field: '1.25rem',
  xl: '1.5rem',
  xxl: '2rem',
  block: '2.5rem',
  section: '3rem',
  chapter: '4rem',
  page: '5rem',
  spread: '6rem',
  canvas: '8rem',
  control: 'var(--ui-control-padding)',
  fieldInset: 'max(0.5rem, var(--ui-control-padding) - 0.125rem)',
})
export const radius = stylex.defineConsts({
  xs: 'var(--ui-radius-xs)',
  sm: 'var(--ui-radius)',
  md: 'calc(var(--ui-radius) + 0.25rem)',
  lg: 'var(--ui-radius-lg)',
  xl: 'var(--ui-radius-xl)',
  full: '999px',
})
export const font = stylex.defineConsts({
  family: 'var(--ui-font)',
  displayFamily: 'var(--ui-font-display, var(--ui-font))',
  mono: 'var(--ui-font-mono)',
  micro: '0.6875rem',
  xs: '0.75rem',
  sm: '0.8125rem',
  control: 'var(--ui-control-size)',
  bodySm: '0.875rem',
  md: '0.9375rem',
  section: '1rem',
  lg: '1.125rem',
  heading: '1.25rem',
  title: '1.5rem',
  displaySm: '2rem',
  display: '2.75rem',
  hero: '4rem',
  regular: '400',
  medium: '500',
  strong: '550',
  bold: '600',
  tight: '1.2',
  // Keep the line box stable when touch inputs increase their type to 16px.
  controlLine: 'max(1.125rem, 2 * var(--ui-control-size) - 0.5rem)',
  relaxed: '1.5',
})
export const shadow = stylex.defineConsts({
  thumb: 'var(--ui-shadow-thumb)',
  floating: 'var(--ui-shadow-floating)',
  modal: 'var(--ui-shadow-modal)',
  rest: 'var(--ui-shadow-rest)',
  bevel: 'var(--ui-bevel)',
  well: 'var(--ui-well)',
})
export const height = stylex.defineConsts({
  sm: 'max(1.5rem, var(--ui-control-height) - 0.25rem)',
  md: 'var(--ui-control-height)',
  lg: 'calc(var(--ui-control-height) + 0.25rem)',
  row: 'var(--ui-row-height)',
})
export const motion = stylex.defineConsts({
  press: 'var(--ui-press)',
  feedback: 'var(--ui-feedback)',
  tooltip: 'var(--ui-tooltip)',
  menu: 'var(--ui-menu)',
  move: 'var(--ui-move)',
  dialog: 'var(--ui-dialog)',
  drawer: 'var(--ui-drawer)',
  scale: 'var(--ui-press-scale)',
  shift: 'var(--ui-shift)',
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
  ease: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  spring:
    'linear(0, 0.148 10%, 0.434 20%, 0.704 30%, 0.891 40%, 0.992 50%, 1.029 60%, 1.03 70%, 1.008 90%, 1)',
})
