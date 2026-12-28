import { control, typography } from './base'
import { Icon } from './Icon'
import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { type UIProps } from './base'
import { color, font, motion, radius, space, height } from './tokens.stylex'

const styles = stylex.create({
  root: {
    '--chevron-angle': { default: '0deg', ':is([open])': '180deg' },
    '--accordion-row': { default: '0fr', ':is([open])': '1fr' },
    '--accordion-opacity': { default: '0', ':is([open])': '1' },
    '--accordion-visibility': { default: 'hidden', ':is([open])': 'visible' },
    '::details-content': {
      display: 'grid',
      // Keep the row measurable while closing, then hide its contents from focus and selection.
      contentVisibility: 'visible',
      visibility: 'var(--accordion-visibility)',
      gridTemplateRows: 'var(--accordion-row)',
      opacity: 'var(--accordion-opacity)',
      transitionProperty: 'grid-template-rows, visibility, opacity',
      transitionDuration: `${motion.move}, ${motion.move}, ${motion.feedback}`,
      transitionTimingFunction: motion.standard,
      '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
    },
  },
  summary: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    color: { default: color.text, '@media (hover: hover)': { ':hover': color.accent } },
    paddingBlock: space.sm,
    boxSizing: 'border-box',
    overflowWrap: 'anywhere',
    lineHeight: font.normal,
    letterSpacing: 'var(--ui-script-tracking, -0.008em)',
    fontWeight: 550,
    fontSize: font.control,
    minHeight: height.row,
    listStyle: 'none',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    cursor: 'pointer',
    borderRadius: radius.sm,
    outlineOffset: '2px',
    transitionProperty: 'color',
    transitionDuration: motion.feedback,
    '::-webkit-details-marker': { display: 'none' },
  },
  chevron: {
    color: color.muted,
    transform: 'rotate(var(--chevron-angle))',
    transitionProperty: 'transform',
    transitionDuration: motion.move,
    transitionTimingFunction: motion.standard,
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
  },
  clip: { minHeight: 0, overflow: 'clip' },
  body: {
    color: color.muted,
    overflowWrap: 'anywhere',
    lineHeight: font.relaxed,
    paddingBottom: space.lg,
  },
})

export type AccordionProps = UIProps<'details'> & { summary: string }

export function Accordion(props: AccordionProps) {
  const rest = omit(props, 'summary', 'children', 'xstyle')
  return (
    <details {...rest} {...stylex.attrs(styles.root, props.xstyle)}>
      <summary {...stylex.attrs(control.focus, styles.summary)}>
        {props.summary}
        <Icon name="chevronDown" size={16} xstyle={styles.chevron} />
      </summary>
      <div {...stylex.attrs(styles.clip)}>
        <div {...stylex.attrs(typography['body-sm'], styles.body)}>{props.children}</div>
      </div>
    </details>
  )
}
