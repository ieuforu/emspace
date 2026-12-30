import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { createMemo, Show, type ParentProps } from 'solid-js'
import { typography } from './base'
import { Icon } from './Icon'
import { color, font, radius, space } from './tokens.stylex'

const styles = stylex.create({
  box: {
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    boxShadow: 'inset 0 0 0 1px color-mix(in oklab, currentColor 10%, transparent)',
    padding: space.lg,
    borderRadius: radius.md,
    overflowWrap: 'anywhere',
    '@media (forced-colors: active)': { outline: '1px solid CanvasText' },
  },
  neutral: { color: color.text, backgroundColor: color.surface, '--alert-edge': color.line },
  info: { color: color.info, backgroundColor: color.infoTint, '--alert-edge': '#0169cc' },
  warning: { color: color.warning, backgroundColor: color.warningTint, '--alert-edge': '#e25507' },
  success: {
    color: color.success,
    backgroundColor: color.successTint,
    '--alert-edge': 'light-dark(#00a240, #008635)',
  },
  danger: { color: color.danger, backgroundColor: color.dangerTint, '--alert-edge': '#e02e2a' },
  outline: {
    backgroundColor: 'transparent',
    boxShadow: 'inset 0 0 0 1px var(--alert-edge)',
  },
  // Hang the icon outside the text column so wrapped actions line up with the copy.
  inset: {
    '--alert-inset': space.xxl,
    marginInlineStart: 'var(--alert-inset)',
  },
  indicator: {
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginInlineStart: 'calc(-1 * var(--alert-inset))',
    width: space.field,
    height: space.field,
  },
  content: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.lg,
    alignItems: 'center',
  },
  message: {
    display: 'flex',
    gap: space.md,
    alignItems: 'center',
    minWidth: 0,
    flexGrow: 1,
    // Leave the last third for actions. Larger groups wrap as a unit.
    flexBasis: 'max(66.67%, 12rem)',
  },
  end: { flexBasis: 0 },
  bottom: { flexBasis: '100%', alignItems: 'flex-start' },
  copy: { minWidth: 0, textWrap: 'pretty' },
  title: { display: 'block', fontWeight: font.bold },
  description: {
    marginBlockStart: space.hair,
    ':empty': { display: 'none' },
  },
  actions: {
    color: color.text,
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    minWidth: 0,
    maxWidth: '100%',
    gap: space.sm,
  },
  endActions: { maxWidth: '50%' },
})

export type AlertProps = ParentProps<{
  tone?: 'neutral' | 'info' | 'warning' | 'success' | 'danger'
  variant?: 'soft' | 'outline'
  title?: string
  role?: 'status' | 'alert' | 'note'
  indicator?: JSX.Element | false
  actions?: JSX.Element
  actionsPlacement?: 'auto' | 'end' | 'bottom'
  xstyle?: stylex.StyleXStyles
}>

const icons = {
  neutral: 'info',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'warning',
} as const

export function Alert(props: AlertProps) {
  const indicator = createMemo(
    () => props.indicator ?? <Icon name={icons[props.tone ?? 'neutral']} size={20} />,
  )
  return (
    <div
      role={props.role ?? 'note'}
      {...stylex.attrs(
        typography['body-sm'],
        styles.box,
        styles[props.tone ?? 'neutral'],
        props.variant !== 'soft' && styles.outline,
        props.xstyle,
      )}
    >
      <div {...stylex.attrs(styles.content, !!indicator() && styles.inset)}>
        <div
          {...stylex.attrs(
            styles.message,
            props.actionsPlacement === 'end' && styles.end,
            props.actionsPlacement === 'bottom' && styles.bottom,
          )}
        >
          <Show when={indicator()}>
            {(icon) => <span {...stylex.attrs(styles.indicator)}>{icon()}</span>}
          </Show>
          <div {...stylex.attrs(styles.copy)}>
            {props.title ? <strong {...stylex.attrs(styles.title)}>{props.title}</strong> : null}
            <div {...stylex.attrs(!!props.title && styles.description)}>{props.children}</div>
          </div>
        </div>
        <Show when={props.actions}>
          {(actions) => (
            <div
              {...stylex.attrs(
                styles.actions,
                props.actionsPlacement === 'end' && styles.endActions,
              )}
            >
              {actions()}
            </div>
          )}
        </Show>
      </div>
    </div>
  )
}
