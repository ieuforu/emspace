import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import {
  createContext,
  createEffect,
  createUniqueId,
  onSettled,
  type ParentProps,
  useContext,
} from 'solid-js'
import { popover } from './base'
import { exitOverlay } from './overlay'
import { color, font, motion, radius, space } from './tokens.stylex'

const styles = stylex.create({
  anchor: { display: 'inline-flex', verticalAlign: 'middle' },
  tip: {
    borderWidth: 0,
    borderRadius: radius.sm,
    backgroundColor: color.text,
    color: color.raised,
    fontSize: font.xs,
    fontWeight: font.medium,
    lineHeight: 1.5,
    positionArea: 'top',
    positionTryFallbacks: 'flip-block',
    margin: space.sm,
    paddingBlock: space.xs,
    paddingInline: space.sm,
    maxWidth: `min(18rem, 100% - 2 * ${space.sm})`,
    overflowWrap: 'anywhere',
    opacity: { default: 0, ':is([data-visible])': 1 },
    transitionProperty: 'opacity',
    transitionDuration: motion.tooltip,
    transitionTimingFunction: motion.ease,
    ':is([data-instant][data-visible])': { transitionProperty: 'none' },
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
  },
})

const delay = 300
// Keep the group warm while open, then timestamp the grace period on leave.
// This avoids a separate timer (and teardown) for the group itself.
const Group = createContext<{ current?: () => void; instantUntil: number } | null>(null)

/** Share the first hover delay across a toolbar without adding a DOM element. */
export function TooltipGroup(props: ParentProps) {
  const group = { instantUntil: 0 }
  return <Group value={group}>{props.children}</Group>
}

export type TooltipProps = {
  text: string
  /** Initial pointer delay in milliseconds. Focus and warm groups always open instantly. */
  openDelay?: number
  disabled?: boolean
  children: (descriptionId: string) => JSX.Element
  xstyle?: stylex.StyleXStyles
}

export function Tooltip(props: TooltipProps) {
  const group = useContext(Group)
  const id = createUniqueId()
  let anchor!: HTMLSpanElement
  let tip!: HTMLSpanElement
  let timer: ReturnType<typeof setTimeout> | undefined
  let cancelExit: (() => void) | undefined
  function escape(event: KeyboardEvent) {
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      event.isComposing ||
      event.keyCode === 229
    )
      return
    // A pending hover should not claim Escape from an enclosing popover or dialog.
    if (tip.hasAttribute('data-visible')) {
      event.preventDefault()
      event.stopPropagation()
    }
    dismiss()
  }
  function close() {
    cancelExit = undefined
    if (group?.current === interrupt) group.current = undefined
    if (tip.isConnected && tip.matches(':popover-open')) tip.hidePopover()
  }
  // A sibling takes over immediately, even if this tooltip is still fading out.
  function interrupt() {
    clearTimeout(timer)
    tip.ownerDocument.removeEventListener('keydown', escape, true)
    cancelExit?.()
    tip.removeAttribute('data-visible')
    close()
  }
  function dismiss() {
    if (group?.current === interrupt) group.instantUntil = 0
    hide()
  }
  function hide() {
    clearTimeout(timer)
    tip.ownerDocument.removeEventListener('keydown', escape, true)
    if (tip.hasAttribute('data-visible')) cancelExit = exitOverlay(tip, close)
  }
  function enter(hover: boolean) {
    if (props.disabled) return
    clearTimeout(timer)
    if (group && (group.current !== interrupt || cancelExit)) {
      group.current?.()
      group.current = interrupt
    }
    tip.ownerDocument.addEventListener('keydown', escape, true)
    const instant = group !== null && group.instantUntil > performance.now()
    const resume = tip.hasAttribute('data-visible') || cancelExit
    const wait = props.openDelay ?? delay
    if (hover && wait > 0 && !instant && !resume) timer = setTimeout(show, wait)
    else show(instant)
  }
  function show(instant = false) {
    if (props.disabled || !tip.showPopover || !anchor.getClientRects().length) {
      interrupt()
      return
    }
    cancelExit?.()
    cancelExit = undefined
    if (group) {
      tip.toggleAttribute('data-instant', instant)
      group.instantUntil = Infinity
    }
    if (!tip.matches(':popover-open')) {
      tip.showPopover({ source: anchor })
      if (!instant) void getComputedStyle(tip).opacity
    }
    tip.setAttribute('data-visible', '')
  }
  function reset() {
    if (group?.current === interrupt) group.instantUntil = 0
    interrupt()
  }
  createEffect(
    () => props.disabled,
    (disabled) => {
      if (disabled) reset()
    },
  )
  onSettled(() => reset)
  return (
    <span
      ref={(el) => {
        anchor = el
      }}
      data-ui-tooltip-anchor=""
      {...stylex.attrs(styles.anchor)}
      onFocusIn={() => enter(false)}
      onFocusOut={dismiss}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') enter(true)
      }}
      onPointerLeave={() => {
        if (!anchor.querySelector(':focus-visible')) {
          clearTimeout(timer)
          if (group?.current === interrupt && tip.hasAttribute('data-visible')) {
            group.instantUntil = performance.now() + delay
          }
          timer = setTimeout(hide, 120)
        }
      }}
      onClick={dismiss}
    >
      {props.children(id)}
      <span
        ref={(el) => {
          tip = el
        }}
        id={id}
        role="tooltip"
        popover="manual"
        {...stylex.attrs(popover.anchored, styles.tip, props.xstyle)}
      >
        {props.disabled ? '' : props.text}
      </span>
    </span>
  )
}
