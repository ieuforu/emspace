import * as stylex from '@stylexjs/stylex'
import { color, motion, radius, space } from './tokens.stylex'

export const selectControl = stylex.create({
  // Reserve enough space for the clear action before the chevron, including at touch sizes.
  field: {
    '--select-target': { default: '1.5rem', '@media (pointer: coarse)': 'max(32px, 1.5rem)' },
  },
  trigger: {
    width: '100%',
    borderRadius: 'var(--ui-action-radius)',
    paddingInlineStart: 'calc(var(--ui-control-padding) + 0.125rem)',
    paddingInlineEnd: space.control,
    fontWeight: 500,
  },
  indicator: {
    marginInlineEnd: '-0.25rem',
    color: color.muted,
  },
  icon: {
    display: 'grid',
    placeItems: 'center',
    cursor: { default: 'pointer', ':disabled': 'not-allowed' },
    padding: 0,
    width: 'var(--select-target)',
    height: 'var(--select-target)',
    borderRadius: radius.xs,
    flexShrink: 0,
    borderWidth: 0,
    outlineOffset: '-2px',
    color: { default: color.muted, ':enabled:hover': color.text },
    backgroundColor: { default: 'transparent', ':enabled:hover': color.surface },
    transitionProperty: 'color, background-color',
    transitionDuration: motion.feedback,
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
  },
  label: { minWidth: 0, overflowWrap: 'anywhere' },
  hint: {
    marginInlineStart: 'auto',
    minWidth: 0,
    flexShrink: 0,
    maxWidth: '45%',
    overflowWrap: 'anywhere',
  },
  // Preserve one text edge when the selected row changes.
  checkSlot: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    width: '1rem',
  },
  check: { color: color.text, scale: '0.85 1' },
  option: {
    paddingInline: space.sm,
    justifyContent: 'start',
    gap: space.xs,
    ':is([aria-selected="true"])': { fontWeight: 600 },
  },
  clear: {
    position: 'absolute',
    insetInlineEnd: 'calc(var(--ui-control-padding) + 0.625rem)',
    top: '50%',
    transform: 'translateY(-50%)',
  },
})
