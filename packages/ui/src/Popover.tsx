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
      ':is([data-visible])': 'none',
    },
    transitionProperty: 'opacity, transform',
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
      const target = node.querySelector<HTMLElement>('[autofocus], [data-initial-focus]') ?? node
      target.focus({ preventScroll: true })
    },
  )
  function close() {
    setOpen(false)
    trigger.focus({ preventScroll: true })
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
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              e.stopPropagation()
              close()
            }
          }}
          {...stylex.attrs(popover.anchored, popover.surface, floating.panel, props.xstyle)}
        >
          {typeof props.children === 'function' ? props.children(close) : props.children}
        </div>
      </Show>
    </>
  )
}
