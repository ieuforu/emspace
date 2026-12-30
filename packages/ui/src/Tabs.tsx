import { createSelection } from './navigation'
import { control } from './base'
import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { createEffect, createMemo, Show, createUniqueId, For } from 'solid-js'
import { color, font, motion, radius, shadow, space, height } from './tokens.stylex'

const fade = stylex.keyframes({ from: { opacity: 0.4 }, to: { opacity: 1 } })
const styles = stylex.create({
  list: {
    isolation: 'isolate',
    display: 'flex',
    '--ui-row-gap': {
      default: space.xs,
      '@media (max-width: 24rem)': '0px',
      '@media (min-width: 30rem)': space.md,
    },
    overflowX: 'auto',
    boxShadow: `inset 0 -1px ${color.line}`,
  },
  tab: {
    position: 'relative',
    flexShrink: 0,
    // The scroll container clips outside rings. Keep space inside each hit target.
    paddingInline: { default: space.icon, '@media (max-width: 24rem)': space.xs },
    borderRadius: radius.xs,
    paddingBlock: space.md,
    borderWidth: 0,
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontFamily: font.family,
    minHeight: height.md,
    boxSizing: 'border-box',
    fontSize: {
      default: font.control,
      '@media (max-width: 24rem)': font.sm,
      '@media (max-width: 21rem)': font.xs,
    },
    fontWeight: 550,
    color: { default: color.muted, ':enabled:hover': color.text, ':disabled': color.disabled },
    ':disabled': { cursor: 'not-allowed', opacity: 0.72 },
    minWidth: '1.5rem',
    maxWidth: '100%',
    overflowWrap: 'anywhere',
    '@media (pointer: coarse)': { minWidth: '2.75rem', minHeight: '2.75rem' },
    outlineOffset: '-2px',
    transitionProperty: 'color',
    transitionDuration: motion.feedback,
    letterSpacing: 'var(--ui-script-tracking, -0.008em)',
    lineHeight: font.normal,
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    insetInline: 0,
    height: '2px',
    zIndex: -1,
    pointerEvents: 'none',
    opacity: 0,
    '@media (forced-colors: active)': { backgroundColor: 'Highlight' },
    backgroundColor: color.accent,
    borderRadius: radius.full,
    transitionProperty: 'transform',
    transitionTimingFunction: motion.ease,
    transitionDuration: motion.move,
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
  },
  raised: {
    height: '100%',
    backgroundColor: color.raised,
    borderRadius: radius.sm,
    boxShadow: shadow.rest,
    '@media (forced-colors: active)': { backgroundColor: 'transparent' },
  },
  visible: { opacity: 1 },
  compactList: {
    display: 'flex',
    maxWidth: '100%',
    boxSizing: 'border-box',
    width: 'fit-content',
    padding: space.xs,
    '--ui-row-gap': space.hair,
    flexWrap: 'wrap',
    backgroundColor: color.surface,
    borderRadius: radius.md,
    boxShadow: shadow.well,
  },
  compact: {
    paddingBlock: space.xs,
    minHeight: height.sm,
    paddingInline: { default: space.md, '@media (max-width: 26rem)': space.xs },
    fontSize: { default: font.sm, '@media (max-width: 21rem)': font.xs },
    borderRadius: radius.sm,
  },
  current: {
    '@media (forced-colors: active)': { textDecoration: 'underline' },
  },
  selected: { color: color.accent },
  panel: {
    animationName: fade,
    animationDuration: motion.feedback,
    animationTimingFunction: motion.ease,
    outlineOffset: '4px',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'none' },
  },
})

export type TabItem = { value: string; label: string; disabled?: boolean; panel: () => JSX.Element }
export type TabsProps = {
  label: string
  items: readonly TabItem[]
  variant?: 'line' | 'compact'
  lazy?: boolean
  value?: string
  onValueChange?: (value: string) => void
  xstyle?: stylex.StyleXStyles
}

export function Tabs(props: TabsProps) {
  const id = createUniqueId()

  const {
    current: active,
    select,
    move,
  } = createSelection<TabItem>({
    items: () => props.items,
    key: (item) => item.value,
    disabled: (item) => !!item.disabled,
    value: () => props.value,
    onChange: (value) => props.onValueChange?.(value),
  })
  let list!: HTMLDivElement
  let indicator: HTMLElement | undefined
  createEffect(active, () => {
    // Each marker belongs to its tab. Measure only on selection, never on scroll
    // or resize. During a reversal the previous marker may still be in flight.
    const from = indicator
    const tab = list.querySelector<HTMLElement>('[aria-selected="true"]')
    indicator = tab?.querySelector<HTMLElement>('[aria-hidden]') ?? undefined
    if (!from?.isConnected || !tab || !indicator || from === indicator) return
    const before = from.getBoundingClientRect()
    const after = tab.getBoundingClientRect()
    if (!before.width || !after.width || getComputedStyle(indicator).transitionDuration === '0s')
      return
    const dx = before.left + before.width / 2 - after.left - after.width / 2
    const dy = before.bottom - after.bottom
    indicator.style.transition = 'none'
    indicator.style.transform = `translate(${dx}px, ${dy}px) scaleX(${before.width / after.width})`
    void getComputedStyle(indicator).transform
    indicator.style.removeProperty('transition')
    indicator.style.removeProperty('transform')
  })
  function navigate(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
    const list = event.currentTarget as HTMLElement
    const next = move(event.key, {
      orientation: 'horizontal',
      rtl: getComputedStyle(list).direction === 'rtl',
    })
    if (next === undefined) return
    event.preventDefault()
    list.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus()
  }
  return (
    <div {...stylex.attrs(props.xstyle)}>
      <div
        ref={(node) => {
          list = node
        }}
        role="tablist"
        data-ui-button-row=""
        aria-label={props.label}
        {...stylex.attrs(styles.list, props.variant === 'compact' ? styles.compactList : null)}
        onKeyDown={navigate}
      >
        <For each={props.items}>
          {(item, i) => (
            <button
              type="button"
              role="tab"
              disabled={item.disabled}
              id={`${id}-tab-${i()}`}
              aria-controls={`${id}-panel-${i()}`}
              aria-selected={active() === item ? 'true' : 'false'}
              tabindex={active() === item ? 0 : -1}
              onClick={() => select(item)}
              {...stylex.attrs(
                control.focus,
                styles.tab,
                active() === item ? styles.selected : null,
                props.variant === 'compact' ? styles.compact : null,
                props.variant === 'compact' && active() === item ? styles.current : null,
              )}
            >
              <span
                aria-hidden="true"
                {...stylex.attrs(
                  styles.indicator,
                  props.variant === 'compact' && styles.raised,
                  active() === item && styles.visible,
                )}
              />
              {item.label}
            </button>
          )}
        </For>
      </div>
      <For each={props.items}>
        {(item, i) => (
          <div
            role="tabpanel"
            id={`${id}-panel-${i()}`}
            aria-labelledby={`${id}-tab-${i()}`}
            tabindex={0}
            hidden={active() !== item}
            {...stylex.attrs(control.focus, styles.panel)}
          >
            <Panel item={item} visible={!props.lazy || active() === item} />
          </div>
        )}
      </For>
    </div>
  )
}

// Mount once on first visit so switching tabs preserves form input.
function Panel(props: { item: TabItem; visible: boolean }) {
  const visited = createMemo<boolean>((previous = false) => previous || props.visible)
  return <Show when={visited()}>{props.item.panel()}</Show>
}
