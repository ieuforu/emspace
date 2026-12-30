import * as stylex from '@stylexjs/stylex'
import { createEffect, createSignal } from 'solid-js'
import type { JSX } from '@solidjs/web'
import {
  createResizableController,
  Resizable as Group,
  ResizableHandle,
  ResizablePanel,
} from '@ui-sdk/solid/resizable'
import { control } from './base'
import { color, motion, radius } from './tokens.stylex'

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
  pane: {
    outlineOffset: -3,
    minWidth: 0,
    minHeight: 0,
    overflow: 'auto',
    overscrollBehavior: 'contain',
  },
  handle: {
    display: 'grid',
    placeItems: 'center',
    outlineOffset: -2,
    backgroundColor: { default: color.surface, ':is([data-dragging][data-snap])': color.accent },
    color: {
      default: color.edge,
      ':is(:hover,:focus-visible,[data-dragging]):not([data-disabled])': color.accent,
      ':is([data-dragging][data-snap]):not([data-disabled])': color.onAccent,
    },
    '--grip-scale': { default: '1', ':is([data-dragging])': '1.25' },
  },
  column: { width: '1rem', '@media (pointer:coarse)': { width: '1.5rem' } },
  row: { height: '1rem', '@media (pointer:coarse)': { height: '1.5rem' } },
  bar: {
    display: 'block',
    backgroundColor: 'currentColor',
    borderRadius: radius.full,
    width: 3,
    height: 30,
    '@media (prefers-reduced-motion: no-preference)': {
      scale: 'var(--grip-scale)',
      transitionProperty: 'scale',
      transitionDuration: motion.move,
      transitionTimingFunction: motion.spring,
    },
  },
  flat: { width: 30, height: 3 },
})
export type ResizableProps = {
  label: string
  first: JSX.Element
  second: JSX.Element
  orientation?: 'horizontal' | 'vertical' | 'auto'
  defaultSize?: number
  minSize?: number
  /** Settle near-center pointer releases at 50%. Keyboard steps remain exact. */
  snapToCenter?: boolean
  collapsible?: boolean
  disabled?: boolean
  onSizeChange?: (percent: number) => void
  xstyle?: stylex.StyleXStyles
}
export function Resizable(props: ResizableProps) {
  let group!: HTMLElement
  const controller = createResizableController()
  const [nearCenter, setNearCenter] = createSignal(false)
  let snapRange = 2.5
  const [narrow, setNarrow] = createSignal(false)
  const vertical = () =>
    props.orientation === 'vertical' || (props.orientation === 'auto' && narrow())
  createEffect(
    () => [props.orientation, props.snapToCenter] as const,
    ([orientation, snap]) => {
      if ((orientation !== 'auto' && !snap) || typeof ResizeObserver === 'undefined') return
      // Measure the split itself so a narrow sidebar and enlarged type both work.
      const measure = () => {
        let stacked = orientation === 'vertical'
        if (orientation === 'auto') {
          const rem = parseFloat(getComputedStyle(group.ownerDocument.documentElement).fontSize)
          stacked = group.clientWidth < 14 * rem
          setNarrow(stacked)
        }
        // Cap the catch area at 6px, even in a full-width workspace.
        const length = stacked ? group.clientHeight : group.clientWidth
        snapRange = Math.min(2.5, (6 / length) * 100)
      }
      measure()
      const observer = new ResizeObserver(measure)
      observer.observe(group)
      return () => observer.disconnect()
    },
  )
  const min = () => Math.max(0, Math.min(50, props.minSize ?? 20))
  const start = () => Math.max(min(), Math.min(100 - min(), props.defaultSize ?? 40))
  return (
    <Group
      ref={(el) => {
        group = el
      }}
      orientation={vertical() ? 'vertical' : 'horizontal'}
      disabled={props.disabled}
      controller={controller}
      onLayoutChange={([size], details) => {
        if (props.snapToCenter)
          setNearCenter(details.reason === 'drag' && Math.abs(size - 50) <= snapRange)
        props.onSizeChange?.(size)
      }}
      onLayoutCommit={([size], details) => {
        // Let the SDK own capture, constraints, Escape and keyboard steps.
        if (
          props.snapToCenter &&
          details.reason === 'drag' &&
          details.event?.type === 'pointerup' &&
          Math.abs(size - 50) <= snapRange
        )
          controller.setLayout([50, 50])
      }}
      {...stylex.attrs(styles.group, props.xstyle)}
    >
      <ResizablePanel
        tabindex={0}
        defaultSize={start()}
        minSize={min()}
        collapsible={props.collapsible}
        {...stylex.attrs(control.focus, styles.pane)}
      >
        {props.first}
      </ResizablePanel>
      <ResizableHandle
        aria-label={props.label}
        data-snap={props.snapToCenter && nearCenter() ? '' : undefined}
        {...stylex.attrs(control.focus, styles.handle, vertical() ? styles.row : styles.column)}
      >
        <span aria-hidden="true" {...stylex.attrs(styles.bar, vertical() && styles.flat)} />
      </ResizableHandle>
      <ResizablePanel
        tabindex={0}
        defaultSize={100 - start()}
        minSize={min()}
        {...stylex.attrs(control.focus, styles.pane)}
      >
        {props.second}
      </ResizablePanel>
    </Group>
  )
}
