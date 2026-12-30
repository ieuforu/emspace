import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { color, font, height, motion, radius, shadow, space } from './tokens.stylex'

// StyleX owns class and style. Keep native attributes, events and refs.
export type UIProps<Tag extends keyof JSX.IntrinsicElements> = Omit<
  JSX.IntrinsicElements[Tag],
  'class' | 'style'
> & { xstyle?: stylex.StyleXStyles }

export const typography = stylex.create({
  micro: {
    fontFamily: font.family,
    fontSize: font.micro,
    fontWeight: 500,
    lineHeight: '1rem',
    letterSpacing: 'normal',
  },
  caption: {
    fontFamily: font.family,
    fontSize: font.xs,
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: 'normal',
    color: color.muted,
  },
  secondary: {
    fontFamily: font.family,
    fontSize: font.sm,
    fontWeight: 400,
    lineHeight: '1.125rem',
    letterSpacing: 'normal',
  },
  'body-sm': {
    fontFamily: font.family,
    fontSize: font.bodySm,
    fontWeight: 400,
    lineHeight: '1.25rem',
    letterSpacing: 'normal',
  },
  body: {
    fontFamily: font.family,
    fontSize: font.md,
    fontWeight: 400,
    lineHeight: '1.375rem',
    letterSpacing: 'normal',
  },
  'body-lg': {
    fontFamily: font.family,
    fontSize: font.section,
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: 'normal',
  },
  'heading-sm': {
    fontFamily: font.family,
    fontSize: font.lg,
    fontWeight: 600,
    lineHeight: '1.625rem',
    letterSpacing: 'normal',
    margin: 0,
    textWrap: 'balance',
  },
  heading: {
    fontFamily: font.family,
    fontSize: font.heading,
    fontWeight: 600,
    lineHeight: 1.3,
    letterSpacing: 'normal',
    margin: 0,
    textWrap: 'balance',
  },
  title: {
    fontFamily: font.family,
    fontSize: font.title,
    fontWeight: 600,
    lineHeight: 'var(--ui-script-leading, 1.75rem)',
    letterSpacing: 'normal',
    margin: 0,
    textWrap: 'balance',
  },
  'display-sm': {
    fontFamily: font.displayFamily,
    fontSize: font.displaySm,
    fontWeight: 600,
    lineHeight: 'var(--ui-script-leading, 1.1875)',
    letterSpacing: 'var(--ui-script-tracking, -0.035em)',
    margin: 0,
    textWrap: 'balance',
  },
  display: {
    fontFamily: font.displayFamily,
    fontSize: font.display,
    fontWeight: 600,
    lineHeight: 'var(--ui-script-leading, 1.13636)',
    letterSpacing: 'var(--ui-script-tracking, -0.04em)',
    margin: 0,
    textWrap: 'balance',
  },
  hero: {
    fontFamily: font.displayFamily,
    fontSize: font.hero,
    fontWeight: 600,
    lineHeight: 'var(--ui-script-leading, 1.0625)',
    letterSpacing: 'var(--ui-script-tracking, -0.045em)',
    margin: 0,
    textWrap: 'balance',
  },
  section: {
    fontFamily: font.family,
    fontSize: font.lg,
    fontWeight: font.bold,
    lineHeight: '1.625rem',
    letterSpacing: 'normal',
    margin: 0,
  },
  label: {
    fontFamily: font.family,
    fontSize: font.sm,
    fontWeight: font.medium,
    lineHeight: '1.125rem',
    letterSpacing: 'normal',
  },
  code: {
    letterSpacing: 'normal',
    fontSize: font.sm,
    fontFamily: font.mono,
    fontWeight: font.regular,
    lineHeight: '1.25rem',
    fontVariantNumeric: 'tabular-nums',
  },
})
export const feedback = stylex.create({
  paint: {
    transitionProperty: 'background-color, color, border-color, box-shadow, opacity',
    transitionDuration: motion.feedback,
    transitionTimingFunction: motion.ease,
  },
  press: {
    transitionProperty: 'transform, box-shadow, opacity, background-color, color',
    // Paint settles first. Only the transform springs back on release.
    transitionDuration: {
      default: `${motion.move}, ${motion.feedback}, ${motion.feedback}, ${motion.feedback}, ${motion.feedback}`,
      ':active': motion.press,
    },
    transitionTimingFunction: {
      default: `${motion.spring}, ${motion.ease}, ${motion.ease}, ${motion.ease}, ${motion.ease}`,
      ':active': motion.ease,
    },
    // Scale the distance from rest, so a scale of 1 still disables every press.
    '--ui-pressed-scale': `calc(1 - (1 - ${motion.scale}) * var(--ui-press-factor, 1))`,
    transform: { default: 'none', ':active:not(:disabled)': 'scale(var(--ui-pressed-scale))' },
  },
})

export const control = stylex.create({
  focus: {
    outlineColor: { ':focus-visible': color.accent },
    outlineStyle: { ':focus-visible': 'solid', ':focus-visible:is([data-pointer-picker])': 'none' },
    outlineWidth: { ':focus-visible': '2px' },
    outlineOffset: '3px',
    '@media (forced-colors: active)': { outlineColor: { ':focus-visible': 'Highlight' } },
  },
  base: {
    boxSizing: 'border-box',
    minWidth: 0,
    minHeight: height.md,
    margin: 0,
    borderRadius: radius.sm,
    fontFamily: font.family,
    fontSize: font.control,
    letterSpacing: 'normal',
    lineHeight: font.controlLine,
    opacity: { ':disabled': 0.5 },
    cursor: { ':disabled': 'not-allowed' },
  },
  // Primary links and native buttons share their shape without sharing semantics.
  action: {
    display: 'inline-flex',
    verticalAlign: 'middle',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.icon,
    textAlign: 'center',
    paddingBlock: space.xs,
    '--ui-button-gutter': 'calc(var(--ui-control-padding) + 0.125rem)',
    '--ui-button-icon-size': '1.125rem',
    paddingInline: 'var(--ui-button-gutter)',
    touchAction: 'manipulation',
    overflowWrap: 'anywhere',
    borderWidth: 0,
    fontWeight: font.medium,
    userSelect: 'none',
    WebkitUserSelect: 'none',
    textDecoration: 'none',
    cursor: { default: 'pointer', ':disabled': 'not-allowed' },
    '@media (forced-colors: active)': {
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: 'ButtonText',
    },
  },
  sm: {
    '--ui-press-factor': '1.2',
    minHeight: height.sm,
    gap: space.xs,
    paddingBlock: space.hair,
    '--ui-button-gutter': 'max(0.5rem, var(--ui-control-padding) - 0.0625rem)',
  },
  lg: {
    '--ui-press-factor': '0.8',
    minHeight: height.lg,
    paddingBlock: space.icon,
  },
  primary: {
    // The disabled label and fill swap polarity. Cross-fading them loses contrast.
    '::after': { transitionProperty: 'transform, box-shadow' },
    '--ui-button-fill': {
      default: color.accent,
      ':is(:disabled,[data-disabled])': 'color-mix(in oklab, var(--ui-text) 8%, var(--ui-raised))',
      '@media (hover: hover)': {
        ':hover:not(:disabled,[aria-disabled="true"]):not(:active)': color.hover,
      },
      ':active:not(:disabled,[aria-disabled="true"])': color.active,
    },
    color: { default: color.onAccent, ':is(:disabled,[data-disabled])': color.disabled },
    opacity: { ':is(:disabled,[data-disabled])': 1 },
    '--ui-button-shadow': {
      ':is(:disabled,[data-disabled])': 'none',
      default: shadow.bevel + ', ' + shadow.rest,
      ':active:not(:disabled,[aria-disabled="true"])': shadow.well,
    },
  },
})

export const popover = stylex.create({
  // An inset stroke keeps the full gap between the outer and inner curves.
  surface: {
    borderWidth: 0,
    backgroundColor: color.panel,
    color: color.text,
    backdropFilter: 'var(--ui-blur)',
    boxShadow: `inset 0 0 0 1px ${color.line}, ${shadow.floating}`,
    outlineStyle: 'none',
    '@media (forced-colors: active)': {
      outlineStyle: 'solid',
      outlineColor: 'CanvasText',
      outlineWidth: 1,
      outlineOffset: -1,
    },
  },
  popup: {
    boxSizing: 'border-box',
    overflow: 'auto',
    overscrollBehavior: 'contain',
    maxHeight: 'min(var(--available-height, 100dvh), 100dvh - 1rem)',
    maxWidth: 'calc(100dvw - 1rem)',
    transitionProperty: 'opacity, translate',
    transitionDuration: motion.menu,
    transitionTimingFunction: motion.ease,
    ':is([data-starting-style], [data-ending-style])': {
      opacity: 0,
      translate: '0 calc(-0.5 * var(--ui-shift))',
    },
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
  },
  anchored: {
    boxSizing: 'border-box',
    position: 'fixed',
    inset: 'auto',
    // Let oversized content flip to the roomier side before it starts scrolling.
    maxHeight: `max(100% - 2 * ${space.sm}, 50dvh - anchor-size(height) / 2 - 2 * ${space.sm})`,
  },
})

export const field = stylex.create({
  sizing: {
    width: '100%',
    // Stay within 28px even when touch devices use a 16px input font.
    paddingBlock: `min(0.25rem, (var(--ui-control-height) - ${font.controlLine}) / 2)`,
    paddingInline: space.fieldInset,
    fontSize: { default: '1rem', '@media (pointer: fine)': font.control },
  },
  base: {
    borderRadius: 'var(--ui-field-radius)',
    borderWidth: 0,
    borderStyle: 'none',
    '--field-ring': { default: color.accent, ':is([aria-invalid="true"])': color.danger },
    '--field-stroke': {
      default: color.stroke,
      ':is([aria-invalid="true"])': color.danger,
      ':is([aria-expanded="true"]):not([aria-invalid="true"])': 'var(--ui-stroke-hover)',
    },
    // An inset stroke keeps input, select and textarea text on the same grid.
    boxShadow: {
      default: 'inset 0 0 0 1px var(--field-stroke), ' + shadow.well,
      '@media (hover:hover)': {
        ':hover:not(:focus-within):not(:disabled):not([data-disabled]):not([aria-invalid="true"])':
          'inset 0 0 0 1px var(--ui-stroke-hover), ' + shadow.well,
      },
      ':focus-within:not([data-pointer-picker])':
        'inset 0 0 0 1px var(--field-ring), 0 0 0 3px color-mix(in oklab, var(--field-ring) 18%, transparent)',
    },
    // System colors suppress shadows. Retain a real outline for that case.
    outlineStyle: 'none',
    '@media (forced-colors: active)': {
      outlineStyle: 'solid',
      outlineColor: { default: 'CanvasText', ':focus-within': 'Highlight' },
      outlineWidth: { default: '1px', ':focus-within': '2px' },
      outlineOffset: { default: '-1px', ':focus-within': '2px' },
    },
    color: { default: color.text, '::placeholder': color.muted, ':disabled': color.disabled },
    opacity: { ':disabled': 1 },
    backgroundColor: { default: 'transparent', ':disabled': color.surface },
    caretColor: color.accent,
  },
})

export type ChoiceProps = Omit<UIProps<'input'>, 'children' | 'type' | 'role'>

export const choice = stylex.create({
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    minHeight: {
      default: height.sm,
      '@media (pointer: coarse)': 'max(2.75rem, var(--ui-control-height))',
    },
    fontFamily: font.family,
    fontSize: font.control,
    lineHeight: font.controlLine,
    overflowWrap: 'anywhere',
    cursor: { default: 'pointer', ':has(:disabled)': 'not-allowed' },
    userSelect: 'none',
    WebkitUserSelect: 'none',
  },
  base: {
    flexShrink: 0,
    margin: 0,
    position: 'relative',
    // Extend the touch area without changing the control's optical alignment.
    '@media (pointer: coarse)': {
      '::after': { content: '""', position: 'absolute', inset: '-0.25rem' },
    },
    touchAction: 'manipulation',
    verticalAlign: 'middle',
    accentColor: color.accent,
    cursor: { default: 'pointer', ':disabled': 'not-allowed' },
    opacity: { ':disabled': 0.5 },
  },

  mark: {
    '@media (forced-colors: none)': {
      appearance: 'none',
      boxSizing: 'border-box',
      display: 'inline-grid',
      placeItems: 'center',
      borderStyle: 'solid',
      borderWidth: '1px',
      '::before': {
        content: '""',
        width: '75%',
        height: '75%',
        backgroundColor: color.onAccent,
        opacity: 0,
        transform: 'scale(0.55)',
        transitionProperty: 'transform, opacity',
        transitionDuration: motion.feedback,
        transitionTimingFunction: motion.ease,
      },
      ':checked::before': {
        opacity: 1,
        transform: 'scale(1)',
        transitionTimingFunction: `${motion.spring}, ${motion.ease}`,
        transitionDuration: `${motion.move}, ${motion.feedback}`,
      },
    },
  },
  checkbox: {
    width: '1.125rem',
    height: '1.125rem',
    '@media (forced-colors: none)': {
      borderRadius: radius.xs,
      // Only the mark moves. Keep the hit area and keyboard outline still.
      '--check-fill': {
        default: color.accent,
        '@media (hover: hover)': { ':enabled:hover:not(:active)': color.hover },
        ':enabled:active': color.active,
      },
      '--check-edge': {
        default: color.stroke,
        '@media (hover: hover)': { ':enabled:hover:not(:checked,:indeterminate)': color.muted },
        ':is(:checked,:indeterminate)': 'var(--check-fill)',
      },
      borderColor: { default: 'var(--check-edge)', ':is([aria-invalid="true"])': color.danger },
      backgroundColor: {
        default: 'transparent',
        ':enabled:active:not(:checked,:indeterminate)': color.surface,
        ':is(:checked,:indeterminate)': 'var(--check-fill)',
      },
      boxShadow: { default: shadow.well, ':is(:checked,:indeterminate)': shadow.bevel },
      '::before': { clipPath: 'polygon(3% 48%, 14% 37%, 39% 62%, 85% 15%, 97% 27%, 39% 86%)' },
      ':indeterminate::before': {
        opacity: 1,
        transform: 'none',
        clipPath: 'inset(42% 10% round 1px)',
      },
    },
  },
  radio: {
    width: '1rem',
    height: '1rem',
    '@media (forced-colors: none)': {
      backgroundColor: { default: 'transparent', ':checked': color.accent },
      borderColor: {
        default: color.stroke,
        ':checked': color.accent,
        '@media (hover: hover)': { ':enabled:hover:not(:checked)': color.muted },
      },
      boxShadow: { default: shadow.well, ':checked': shadow.bevel },
      borderRadius: radius.full,
      '::before': { width: space.icon, height: space.icon, borderRadius: radius.full },
    },
  },
})
