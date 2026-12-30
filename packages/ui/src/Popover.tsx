import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { createSignal, createUniqueId, Show } from 'solid-js'
import { popover } from './base'
import { Button, type ButtonProps } from './Button'
import { createAnchored } from './overlay'
import { color, motion, radius, space } from './tokens.stylex'

export const floating = stylex.create({
  panel: {
    positionArea: 'block-end span-inline-end',
    positionTryFallbacks: 'flip-inline, flip-block, flip-block flip-inline, bottom, top',
    marginBlock: space.sm,
    marginInline: 0,
    overflow: 'auto',
    overscrollBehavior: 'contain',
    width: 'min(18rem, 100dvw - 1rem)',
    maxWidth: 'calc(100dvw - 1rem)',
    color: color.text,
    overflowWrap: 'anywhere',
    padding: space.lg,
    borderRadius: radius.lg,
    opacity: { default: 0, ':is([data-visible])': 1 },
    transform: {
      default: 'translateY(calc(-0.5 * var(--ui-shift)))',
      ':is([data-side="top"]):not([data-visible])': 'translateY(calc(0.5 * var(--ui-shift)))',
      ':is([data-visible])': 'none',
    },
    transitionProperty: { default: 'opacity, transform', ':is([data-positioning])': 'none' },
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
    transitionDuration: motion.menu,
    transitionTimingFunction: { default: motion.exit, ':is([data-visible])': motion.ease },
  },
})
export type PopoverProps = {
  label: string
  trigger?: JSX.Element
  triggerStyle?: stylex.StyleXStyles
  tone?: ButtonProps['tone']
  id?: string
  'aria-invalid'?: 'true' | 'false'
  'aria-describedby'?: string
  disabled?: boolean
  children: JSX.Element | ((close: () => void) => JSX.Element)
  xstyle?: stylex.StyleXStyles
}
export function Popover(props: PopoverProps) {
  const id = createUniqueId()
  // A disabled trigger cannot take focus or dismiss its own panel. Forget
  // the open state as soon as the owner disables it, including mid-transition.
  const [open, setOpen] = createSignal<boolean>((last = false) => !props.disabled && last)
  let trigger!: HTMLButtonElement
  const overlay = createAnchored(
    open,
    () => trigger,
    () => setOpen(false),
    (node) => {
      // CSS may flip the panel above its trigger. Enter and leave from the anchor edge.
      if (!node.dataset.side) {
        node.setAttribute('data-positioning', '')
        node.dataset.side =
          node.getBoundingClientRect().top < trigger.getBoundingClientRect().top ? 'top' : 'bottom'
        // Resolve the flipped starting position without animating across the anchor.
        void getComputedStyle(node).transform
        node.removeAttribute('data-positioning')
      }
      const target = node.querySelector<HTMLElement>('[autofocus], [data-initial-focus]')
      target?.focus({ preventScroll: true })
      // Disabled and hidden targets cannot receive focus. Keep Escape in this panel.
      if (!node.contains(node.ownerDocument.activeElement)) node.focus({ preventScroll: true })
    },
  )
  function close() {
    setOpen(false)
    trigger.focus({ preventScroll: true })
  }
  function escape(e: KeyboardEvent) {
    // A nested menu may consume Escape without stopping propagation.
    if (
      e.key === 'Escape' &&
      !e.defaultPrevented &&
      !e.isComposing &&
      e.keyCode !== 229 &&
      open()
    ) {
      e.preventDefault()
      e.stopPropagation()
      close()
    }
  }
  return (
    <>
      <Button
        ref={(el) => {
          trigger = el
        }}
        tone={props.tone ?? 'secondary'}
        id={props.id}
        aria-describedby={props['aria-describedby']}
        aria-invalid={props['aria-invalid']}
        disabled={props.disabled}
        aria-label={props.label}
        aria-haspopup="dialog"
        aria-expanded={open() ? 'true' : 'false'}
        aria-controls={open() ? id : undefined}
        xstyle={props.triggerStyle}
        onKeyDown={escape}
        onClick={() => setOpen((v) => !v)}
      >
        {props.trigger ?? props.label}
      </Button>
      <Show when={overlay.mounted()}>
        <div
          id={id}
          role="dialog"
          aria-label={props.label}
          popover="manual"
          ref={overlay.ref}
          tabindex={-1}
          onKeyDown={escape}
          {...stylex.attrs(popover.anchored, popover.surface, floating.panel, props.xstyle)}
        >
          {typeof props.children === 'function' ? props.children(close) : props.children}
        </div>
      </Show>
    </>
  )
}
