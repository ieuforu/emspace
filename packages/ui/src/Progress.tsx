import * as stylex from '@stylexjs/stylex'
import { color, radius, motion } from './tokens.stylex'

const styles = stylex.create({
  track: {
    display: 'block',
    height: 5,
    width: '100%',
    backgroundColor: color.line,
    borderRadius: radius.full,
    overflow: 'hidden',
    forcedColorAdjust: 'none',
    '@media (forced-colors: active)': { backgroundColor: 'GrayText' },
  },
  fill: {
    display: 'block',
    height: '100%',
    backgroundColor: color.accent,
    borderRadius: radius.full,
    // Slide a full-size fill so the leading cap keeps its radius at every value.
    position: 'relative',
    insetInlineStart: 'calc(-1 * var(--progress-offset))',
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
    transitionProperty: 'inset-inline-start',
    transitionTimingFunction: motion.ease,
    transitionDuration: motion.move,
    '@media (forced-colors: active)': { backgroundColor: 'Highlight' },
  },
  amount: (ratio: number) => ({ '--progress-offset': (1 - ratio) * 100 + '%' }),
})
export type ProgressProps = {
  label: string
  value: number
  max?: number
  'aria-valuetext'?: string
  xstyle?: stylex.StyleXStyles
}
export function Progress(props: ProgressProps) {
  const max = () => {
    const limit = props.max ?? 100
    return Number.isFinite(limit) && limit > 0 ? limit : 100
  }
  const value = () => (Number.isFinite(props.value) ? Math.min(max(), Math.max(0, props.value)) : 0)
  return (
    <span
      role="progressbar"
      aria-label={props.label}
      aria-valuemin={0}
      aria-valuemax={max()}
      aria-valuenow={value()}
      aria-valuetext={props['aria-valuetext']}
      {...stylex.attrs(styles.track, props.xstyle)}
    >
      <span {...stylex.attrs(styles.fill, styles.amount(value() / max()))} />
    </span>
  )
}
