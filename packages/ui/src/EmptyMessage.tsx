import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { Show } from 'solid-js'
import { typography } from './base'
import { color, font, radius, space } from './tokens.stylex'

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
    paddingBlock: space.xl,
    textAlign: 'center',
    overflowWrap: 'anywhere',
    textWrap: 'balance',
    color: color.text,
  },
  icon: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    width: space.block,
    height: space.block,
    borderRadius: radius.md,
    marginBottom: space.md,
    color: color.muted,
    backgroundColor: color.surface,
  },
  title: { fontWeight: font.bold, maxWidth: '100%' },
  description: {
    maxWidth: 'min(100%, 40ch)',
    color: color.muted,
    margin: 0,
  },
  afterTitle: { marginBlockStart: space.xs },
  actions: {
    marginBlockStart: space.lg,
    maxWidth: '100%',
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: space.sm,
  },
})

export type EmptyMessageProps = {
  title?: string
  description?: string
  /** Decorative. Put interactive elements in actions. */
  icon?: JSX.Element
  actions?: JSX.Element
  xstyle?: stylex.StyleXStyles
}

export function EmptyMessage(props: EmptyMessageProps) {
  return (
    <div {...stylex.attrs(styles.root, props.xstyle)}>
      <Show when={props.icon}>
        {(icon) => (
          <div aria-hidden="true" {...stylex.attrs(styles.icon)}>
            {icon()}
          </div>
        )}
      </Show>
      {props.title ? (
        <strong dir="auto" {...stylex.attrs(typography['body-lg'], styles.title)}>
          {props.title}
        </strong>
      ) : null}
      {props.description ? (
        <p
          dir="auto"
          {...stylex.attrs(
            typography['body-sm'],
            styles.description,
            !!props.title && styles.afterTitle,
          )}
        >
          {props.description}
        </p>
      ) : null}
      <Show when={props.actions}>
        {(actions) => <div {...stylex.attrs(styles.actions)}>{actions()}</div>}
      </Show>
    </div>
  )
}
