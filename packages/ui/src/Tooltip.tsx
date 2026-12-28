import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { createUniqueId, onSettled } from 'solid-js'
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
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
  },
})

export type TooltipProps = {
  text: string
  children: (descriptionId: string) => JSX.Element
  xstyle?: stylex.StyleXStyles
}

export function Tooltip(props: TooltipProps) {
  const id = createUniqueId()
  let anchor!: HTMLSpanElement
  let tip!: HTMLSpanElement
  let timer: ReturnType<typeof setTimeout> | undefined
  let cancelExit: (() => void) | undefined
  function escape(event: KeyboardEvent) {
    if (event.key === 'Escape') hide()
  }
  function close() {
    cancelExit = undefined
    if (tip.isConnected && tip.matches(':popover-open')) tip.hidePopover()
  }
  function hide() {
    clearTimeout(timer)
    document.removeEventListener('keydown', escape)
    if (tip.hasAttribute('data-visible')) cancelExit = exitOverlay(tip, close)
  }
  function show() {
    clearTimeout(timer)
    if (!tip.showPopover || !anchor.getClientRects().length) return
    cancelExit?.()
    cancelExit = undefined
    if (!tip.matches(':popover-open')) {
      tip.showPopover({ source: anchor })
      void getComputedStyle(tip).opacity
    }
    tip.setAttribute('data-visible', '')
    document.addEventListener('keydown', escape)
  }
  onSettled(() => () => {
    clearTimeout(timer)
    document.removeEventListener('keydown', escape)
    cancelExit?.()
  })
  return (
    <span
      ref={(el) => {
        anchor = el
      }}
      {...stylex.attrs(styles.anchor)}
      onFocusIn={show}
      onFocusOut={hide}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') {
          clearTimeout(timer)
          document.addEventListener('keydown', escape)
          if (tip.hasAttribute('data-visible') || cancelExit) show()
          else timer = setTimeout(show, 300)
        }
      }}
      onPointerLeave={() => {
        if (!anchor.matches(':focus-within')) {
          clearTimeout(timer)
          timer = setTimeout(hide, 120)
        }
      }}
      onClick={hide}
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
        {props.text}
      </span>
    </span>
  )
}
