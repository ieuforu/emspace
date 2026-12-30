import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { Button, type ButtonProps } from './Button'
import { height } from './tokens.stylex'
import { iconPaths, iconStroke, type IconWeight } from './iconGeometry'

export type IconName = keyof typeof iconPaths
export const iconNames = Object.keys(iconPaths) as IconName[]
export type IconProps = {
  name: IconName
  size?: number
  label?: string
  filled?: boolean
  weight?: IconWeight
  xstyle?: stylex.StyleXStyles
}
const styles = stylex.create({
  icon: { display: 'inline-block', flexShrink: 0, verticalAlign: 'middle', pointerEvents: 'none' },
  button: { paddingInline: 0, paddingBlock: 0, flexShrink: 0 },
  sm: { width: height.sm },
  md: { width: height.md },
  lg: { width: height.lg },
})
export function Icon(props: IconProps) {
  return (
    <svg
      data-icon={props.name}
      data-no-autosize={props.size === undefined ? undefined : ''}
      role={props.label ? 'img' : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : 'true'}
      width={props.size ?? 18}
      height={props.size ?? 18}
      viewBox="0 0 24 24"
      fill={props.filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      stroke-width={iconStroke(props.size, props.weight)}
      stroke-linecap="round"
      stroke-linejoin="round"
      {...stylex.attrs(styles.icon, props.xstyle)}
    >
      <path d={iconPaths[props.name]} />
    </svg>
  )
}
export type IconButtonProps = Omit<
  ButtonProps,
  'children' | 'aria-label' | 'block' | 'opticallyAlign'
> & {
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
