import * as stylex from '@stylexjs/stylex'
import { color, font, height, radius, space } from './tokens.stylex'

export const search = stylex.create({
  options: {
    boxSizing: 'border-box',
    padding: space.icon,
    scrollPaddingBlock: space.icon,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    fontFamily: font.family,
    fontSize: font.control,
    lineHeight: font.controlLine,
  },
  option: {
    display: { default: 'flex', ':is([hidden])': 'none' },
    gap: space.sm,
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: height.md,
    paddingInline: space.fieldInset,
    paddingBlock: space.xs,
    boxSizing: 'border-box',
    borderRadius: `max(0px, ${radius.md} - ${space.icon})`,
    cursor: 'pointer',
    userSelect: 'none',
    overflowWrap: 'anywhere',
  },
  disabledOption: { opacity: 0.5, cursor: 'not-allowed' },
  active: {
    backgroundColor: color.tint,
    color: color.accent,
    '@media (forced-colors: active)': { outline: '2px solid Highlight', outlineOffset: -2 },
  },
  // Pair with option so losing the last match keeps its inset and minimum height.
  emptyRow: { color: color.muted, cursor: 'default', userSelect: 'text' },
  empty: { color: color.muted, padding: space.md },
  hint: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xs,
    fontSize: font.xs,
    color: color.muted,
    textAlign: 'end',
  },
  field: { position: 'relative', minWidth: 0 },
  command: { paddingInlineStart: 'calc(1rem + 16px)' },
  commandOption: {
    // Allow a hint to move below the label as a unit rather than shrink to a letter.
    flexWrap: 'wrap',
    rowGap: 0,
    paddingInline: `min(${space.fieldInset}, 12px)`,
  },
  commands: { maxHeight: 'min(18rem, 45dvh)', marginTop: space.sm },
  // Reserve the height of the unfiltered list while the command module arrives.
  loading: (count: number) => ({
    height: 'calc(' + count + ' * ' + height.md + ' + 2 * ' + space.icon + ')',
  }),
  magnifier: {
    position: 'absolute',
    insetInlineStart: space.sm,
    top: '50%',
    transform: 'translateY(-50%)',
    color: color.muted,
    pointerEvents: 'none',
  },
})
