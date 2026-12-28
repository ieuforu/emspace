import * as stylex from '@stylexjs/stylex'
import type { JSX } from '@solidjs/web'
import { Resizable as Group, ResizableHandle, ResizablePanel } from '@ui-sdk/solid/resizable'
import { control } from './base'
import { color, radius } from './tokens.stylex'

const styles = stylex.create({
  group: {
    height: '13rem',
    minWidth: 0,
    width: '100%',
    borderRadius: radius.lg,
    border: '1px solid ' + color.line,
    overflow: 'hidden',
    boxSizing: 'border-box',
    backgroundColor: color.raised,
  },
  pane: { minWidth: 0, minHeight: 0, overflow: 'auto', overscrollBehavior: 'contain' },
  handle: {
    display: 'grid',
    placeItems: 'center',
    outlineOffset: -2,
    backgroundColor: color.surface,
    color: { default: color.edge, ':is(:hover,:focus-visible,[data-dragging])': color.accent },
  },
  column: { width: '1rem', '@media (pointer:coarse)': { width: '1.5rem' } },
  row: { height: '1rem', '@media (pointer:coarse)': { height: '1.5rem' } },
  bar: {
    display: 'block',
    backgroundColor: 'currentColor',
    borderRadius: radius.full,
    width: 3,
    height: 30,
  },
  flat: { width: 30, height: 3 },
})
export type ResizableProps = {
  label: string
  first: JSX.Element
  second: JSX.Element
  orientation?: 'horizontal' | 'vertical'
  defaultSize?: number
  minSize?: number
  collapsible?: boolean
  disabled?: boolean
  onSizeChange?: (percent: number) => void
  xstyle?: stylex.StyleXStyles
}
export function Resizable(props: ResizableProps) {
  const vertical = () => props.orientation === 'vertical'
  const min = () => Math.max(0, Math.min(50, props.minSize ?? 20))
  const start = () => Math.max(min(), Math.min(100 - min(), props.defaultSize ?? 40))
  return (
    <Group
      orientation={props.orientation ?? 'horizontal'}
      disabled={props.disabled}
      onLayoutChange={(layout) => props.onSizeChange?.(layout[0])}
      {...stylex.attrs(styles.group, props.xstyle)}
    >
      <ResizablePanel
        tabindex={0}
        defaultSize={start()}
        minSize={min()}
        collapsible={props.collapsible}
        {...stylex.attrs(styles.pane)}
      >
        {props.first}
      </ResizablePanel>
      <ResizableHandle
        aria-label={props.label}
        {...stylex.attrs(control.focus, styles.handle, vertical() ? styles.row : styles.column)}
      >
        <span aria-hidden="true" {...stylex.attrs(styles.bar, vertical() && styles.flat)} />
      </ResizableHandle>
      <ResizablePanel
        tabindex={0}
        defaultSize={100 - start()}
        minSize={min()}
        {...stylex.attrs(styles.pane)}
      >
        {props.second}
      </ResizablePanel>
    </Group>
  )
}
