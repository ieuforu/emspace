import * as stylex from '@stylexjs/stylex'
import { createEffect, createMemo, For } from 'solid-js'
import { control } from './base'
import { nextListIndex } from './navigation'
import { color, font, motion, shadow, space } from './tokens.stylex'

const styles = stylex.create({
  group: {
    display: 'inline-flex',
    isolation: 'isolate',
    width: 'fit-content',
    maxWidth: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    padding: space.hair,
    gap: space.hair,
    backgroundColor: 'light-dark(#ededed, #0d0d0d)',
    borderRadius: 'var(--ui-action-radius)',
    boxShadow: shadow.well,
    verticalAlign: 'middle',
    overflowX: 'auto',
    scrollbarWidth: 'none',
    overscrollBehaviorInline: 'contain',
  },
  block: { display: 'flex', width: '100%' },
  option: {
    position: 'relative',
    flexShrink: 0,
    maxWidth: '100%',
    minHeight: 'calc(var(--ui-control-height) - 0.25rem)',
    minWidth: { default: '1.5rem', '@media (pointer: coarse)': '2.75rem' },
    borderRadius: 'max(0px, var(--ui-action-radius) - 0.125rem)',
    paddingBlock: space.hair,
    paddingInline: 'calc(var(--ui-control-padding) + 0.125rem)',
    overflowWrap: 'anywhere',
    outlineOffset: '-2px',
    borderWidth: 0,
    backgroundColor: 'transparent',
    fontWeight: font.bold,
    color: { default: color.muted, ':enabled:hover': color.text },
    cursor: { default: 'pointer', ':disabled': 'not-allowed' },
    transitionProperty: 'color',
    transitionDuration: motion.feedback,
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
  },
  equal: {
    flex: '1 1 0%',
    minWidth: 'min(100%, 4.25rem)',
  },
  selected: {
    color: color.text,
    '@media (forced-colors: active)': { textDecoration: 'underline' },
  },
  thumb: {
    position: 'absolute',
    inset: 0,
    borderRadius: 'inherit',
    pointerEvents: 'none',
    zIndex: -1,
    boxShadow: shadow.thumb,
    backgroundColor: 'light-dark(var(--ui-raised), #303030)',
    opacity: 0,
    transitionProperty: 'transform',
    transitionDuration: motion.move,
    transitionTimingFunction: motion.ease,
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
  },
  visible: { opacity: 1 },
})

export type SegmentOption = { value: string; label: string; disabled?: boolean }
export type SegmentedControlProps = {
  label: string
  options: readonly SegmentOption[]
  value: string
  onValueChange: (value: string) => void
  name?: string
  disabled?: boolean
  block?: boolean
  xstyle?: stylex.StyleXStyles
}

export function SegmentedControl(props: SegmentedControlProps) {
  // Inline maps can create new objects on each prop read. Share one list with <For>.
  const options = createMemo(() => props.options)
  const current = createMemo(() => options().find((item) => item.value === props.value))
  const tabbable = createMemo(() => {
    const selected = current()
    return selected && !selected.disabled ? selected : options().find((item) => !item.disabled)
  })
  let group!: HTMLDivElement
  let previous: HTMLElement | null = null
  createEffect(current, () => {
    // The thumb lives inside its segment, so a resize never leaves stale measurements.
    const from = previous
    const thumb = group.querySelector<HTMLElement>('[aria-checked=true] > span')
    previous = thumb
    if (!thumb) return
    const segment = thumb.parentElement!
    if (group.scrollWidth > group.clientWidth) {
      const target = segment.getBoundingClientRect()
      const bounds = group.getBoundingClientRect()
      if (target.left < bounds.left) group.scrollLeft += target.left - bounds.left
      else if (target.right > bounds.right) group.scrollLeft += target.right - bounds.right
    }
    if (!from?.isConnected || from === thumb) return
    if (getComputedStyle(thumb).transitionProperty === 'none') return
    const start = from.getBoundingClientRect()
    const end = segment.getBoundingClientRect()
    if (!start.width || !end.width) return
    const dx = start.left + start.width / 2 - end.left - end.width / 2
    thumb.style.transition = 'none'
    thumb.style.transform = `translateX(${dx}px) scaleX(${start.width / end.width})`
    void getComputedStyle(thumb).transform
    thumb.style.removeProperty('transition')
    thumb.style.removeProperty('transform')
  })

  function choose(item: SegmentOption) {
    if (!props.disabled && !item.disabled && item.value !== props.value)
      props.onValueChange(item.value)
  }

  function navigate(event: KeyboardEvent, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || props.disabled)
      return
    const next = nextListIndex(event.key, index, options().length, {
      orientation: event.key === 'ArrowUp' || event.key === 'ArrowDown' ? 'vertical' : 'horizontal',
      rtl: getComputedStyle(group).direction === 'rtl',
      disabled: (i) => !!options()[i].disabled,
    })
    if (next === undefined) return
    event.preventDefault()
    group.querySelectorAll<HTMLButtonElement>('[role=radio]')[next]?.focus()
    choose(options()[next])
  }
  return (
    <div
      role="radiogroup"
      ref={(el) => {
        group = el
      }}
      aria-label={props.label}
      aria-disabled={props.disabled ? 'true' : undefined}
      {...stylex.attrs(styles.group, props.block && styles.block, props.xstyle)}
    >
      <For each={options()}>
        {(item, index) => (
          <button
            type="button"
            role="radio"
            disabled={props.disabled || item.disabled}
            aria-checked={current() === item ? 'true' : 'false'}
            tabindex={tabbable() === item && !props.disabled ? 0 : -1}
            onClick={() => choose(item)}
            onKeyDown={(event) => navigate(event, index())}
            {...stylex.attrs(
              control.base,
              control.focus,
              styles.option,
              props.block && styles.equal,
              current() === item && styles.selected,
            )}
          >
            <span
              aria-hidden="true"
              {...stylex.attrs(styles.thumb, current() === item && styles.visible)}
            />
            {item.label}
          </button>
        )}
      </For>
      {props.name && current() ? (
        <input
          type="hidden"
          name={props.name}
          value={props.value}
          disabled={props.disabled || current()?.disabled}
        />
      ) : null}
    </div>
  )
}
