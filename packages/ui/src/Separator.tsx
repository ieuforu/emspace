import * as stylex from '@stylexjs/stylex'
import { color } from './tokens.stylex'

const styles = stylex.create({
  line: {
    flexShrink: 0,
    backgroundColor: { default: color.line, '@media (forced-colors: active)': 'CanvasText' },
    height: 1,
    alignSelf: 'stretch',
  },
  vertical: { height: 'auto', width: 1, minHeight: '1em' },
})
export type SeparatorProps = {
  vertical?: boolean
  decorative?: boolean
  xstyle?: stylex.StyleXStyles
}
export function Separator(props: SeparatorProps) {
  return (
    <div
      role={props.decorative ? 'presentation' : 'separator'}
      aria-orientation={props.decorative ? undefined : props.vertical ? 'vertical' : 'horizontal'}
      {...stylex.attrs(styles.line, props.vertical && styles.vertical, props.xstyle)}
    />
  )
}
