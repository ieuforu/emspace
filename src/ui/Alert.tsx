import { Icon } from './Icon'
import * as stylex from '@stylexjs/stylex'
import type { ParentProps } from 'solid-js'
import { color, font, radius, space } from './tokens.stylex'

const styles = stylex.create({
  box: {
    display: 'flex',
    alignItems: 'start',
    gap: space.sm,
    fontFamily: font.family,
    fontSize: font.bodySm,
    padding: space.md,
    borderRadius: radius.md,
    overflowWrap: 'anywhere',
    lineHeight: 1.5,
  },
  icon: { flexShrink: 0, marginBlockStart: 'calc((1lh - 18px) / 2)' },
  info: { color: color.info, backgroundColor: color.infoTint },
  warning: { color: color.warning, backgroundColor: color.warningTint },
  success: { color: color.success, backgroundColor: color.successTint },
  danger: { color: color.danger, backgroundColor: color.dangerTint },
  title: { display: 'block', fontWeight: font.bold, marginBottom: space.hair },
})
export type AlertProps = ParentProps<{
  tone?: 'info' | 'warning' | 'success' | 'danger'
  title?: string
  role?: 'status' | 'alert' | 'note'
  xstyle?: stylex.StyleXStyles
}>
export function Alert(props: AlertProps) {
  return (
    <div
      role={props.role ?? 'note'}
      {...stylex.attrs(styles.box, styles[props.tone ?? 'info'], props.xstyle)}
    >
      <Icon name={props.tone ?? 'info'} xstyle={styles.icon} />
      <div>
        {props.title ? <strong {...stylex.attrs(styles.title)}>{props.title}</strong> : null}
        {props.children}
      </div>
    </div>
  )
}
