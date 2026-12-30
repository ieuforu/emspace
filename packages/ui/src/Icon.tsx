import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { Button, type ButtonProps } from './Button'
import { height } from './tokens.stylex'

// All paths share a 24-unit grid and inherit their foreground color.
const paths = {
  plus: 'M4.5 12h15M12 4.5v15',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'm4 12 5 5L20 6',
  chevronDown: 'm5 9 7 7 7-7',
  chevronRight: 'm9 5 7 7-7 7',
  chevronLeft: 'm15 5-7 7 7 7',
  arrowRight: 'M4 12h16m-7-7 7 7-7 7',
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15 15l6 6',
  star: 'm12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1Z',
  calendar: 'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7 3v4m10-4v4M3 10h18',
  folder: 'M3 5h7l2 3h9v11H3Z',
  layers: 'm2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  terminal: 'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3Zm2 5 3 3-3 3m6 0h4',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 13A9 9 0 0 1 11 3 9 9 0 1 0 21 13Z',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.2',
  success: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM7.5 12l3 3 6-6',
  danger: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 7v6m0 4v.2',
  // Lift the apex and punctuation to balance the flat base against the round status icons.
  warning:
    'M10.25 2.55a2 2 0 0 1 3.5 0l8.5 15.5A2 2 0 0 1 20.5 21h-17a2 2 0 0 1-1.75-2.95ZM12 9v4m0 3.5v.2',
  copy: 'M10 9h9q2 0 2 2v8q0 2-2 2h-9q-2 0-2-2v-8q0-2 2-2ZM4 15H3V5q0-2 2-2h10v2',
  play: 'M6 4v16l14-8Z',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
  mail: 'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM3 6l9 7 9-7',
}
export type IconName = keyof typeof paths
export const iconNames = Object.keys(paths) as IconName[]
export type IconProps = {
  name: IconName
  size?: number
  label?: string
  filled?: boolean
  weight?: 'regular' | 'medium' | 'bold'
  xstyle?: stylex.StyleXStyles
}
const styles = stylex.create({
  icon: { display: 'inline-block', flexShrink: 0, verticalAlign: 'middle', pointerEvents: 'none' },
  button: { paddingInline: 0, paddingBlock: 0, flexShrink: 0 },
  sm: { width: height.sm },
  md: { width: height.md },
  lg: { width: height.lg },
})
// Compensate for small sizes on the 24-unit grid. Keep a stroke of at least
// one CSS pixel for commonly used 12–16px glyphs, then taper toward 24px.
const strokes = { regular: 1.5, medium: 1.75, bold: 2.25 }
export function Icon(props: IconProps) {
  const stroke = () => {
    const size = props.size ?? 18
    return strokes[props.weight ?? 'medium'] + (size <= 12 ? 0.5 : size < 18 ? 0.25 : 0)
  }
  return (
    <svg
      data-icon={props.name}
      role={props.label ? 'img' : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : 'true'}
      width={props.size ?? 18}
      height={props.size ?? 18}
      viewBox="0 0 24 24"
      fill={props.filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      stroke-width={stroke()}
      stroke-linecap="round"
      stroke-linejoin="round"
      {...stylex.attrs(styles.icon, props.xstyle)}
    >
      <path d={paths[props.name]} />
    </svg>
  )
}
export type IconButtonProps = Omit<ButtonProps, 'children' | 'aria-label'> & {
  icon: IconName
  label: string
}
export function IconButton(props: IconButtonProps) {
  const rest = omit(props, 'icon', 'label', 'tone', 'xstyle')
  return (
    <Button
      {...rest}
      aria-label={props.label}
      tone={props.tone ?? 'ghost'}
      xstyle={[styles.button, styles[props.size ?? 'md'], props.xstyle]}
    >
      <Icon name={props.icon} size={props.size === 'sm' ? 16 : props.size === 'lg' ? 22 : 18} />
    </Button>
  )
}
