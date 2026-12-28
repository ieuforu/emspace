import * as stylex from '@stylexjs/stylex'

const spin = stylex.keyframes({ to: { transform: 'rotate(360deg)' } })
const styles = stylex.create({
  icon: {
    display: 'inline-block',
    verticalAlign: 'middle',
    flexShrink: 0,
    animationName: spin,
    animationDuration: '800ms',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'none' },
  },
})
export type SpinnerProps = { label?: string; size?: number; xstyle?: stylex.StyleXStyles }
export function Spinner(props: SpinnerProps) {
  return (
    <svg
      role={props.label ? 'status' : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : 'true'}
      width={props.size ?? 18}
      height={props.size ?? 18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={props.size && props.size < 16 ? 2.25 : 2}
      {...stylex.attrs(styles.icon, props.xstyle)}
    >
      <circle cx="12" cy="12" r="9" opacity="0.18" />
      <path d="M12 3a9 9 0 0 1 7.8 13.5" stroke-linecap="round" />
    </svg>
  )
}
