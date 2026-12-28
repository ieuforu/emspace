import * as stylex from '@stylexjs/stylex'
import { color, radius } from './tokens.stylex'

const pulse = stylex.keyframes({ from: { opacity: 0.65 }, to: { opacity: 1 } })
const styles = stylex.create({
  bar: {
    display: 'block',
    height: '0.875rem',
    borderRadius: radius.xs,
    backgroundColor: color.line,
    '@media (forced-colors: active)': { backgroundColor: 'GrayText' },
    animationName: pulse,
    animationDuration: '900ms',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    animationDirection: 'alternate',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'none' },
  },
  round: { height: '2.25rem', width: '2.25rem', borderRadius: radius.full, flexShrink: 0 },
})
export type SkeletonProps = { round?: boolean; xstyle?: stylex.StyleXStyles }
export function Skeleton(props: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      {...stylex.attrs(styles.bar, props.round && styles.round, props.xstyle)}
    />
  )
}
