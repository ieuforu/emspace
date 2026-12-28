import * as stylex from '@stylexjs/stylex'
import { createEffect, createMemo, createSignal, onSettled, Show } from 'solid-js'
import { popover } from './base'
import { IconButton } from './Icon'
import { createOverlay } from './overlay'
import { color, font, motion, radius, space } from './tokens.stylex'

const styles = stylex.create({
  toast: {
    position: 'fixed',
    inset: 'auto',
    bottom: 'max(1.25rem, env(safe-area-inset-bottom))',
    insetInline: space.lg,
    marginInline: 'auto',
    marginBlock: 0,
    boxSizing: 'border-box',
    width: 'fit-content',
    maxWidth: 'calc(100% - 2rem)',
    color: color.text,
    borderRadius: `calc(${radius.sm} + ${space.sm})`,
    padding: space.sm,
    paddingInlineStart: space.lg,
    ':popover-open': { display: 'flex' },
    alignItems: 'center',
    gap: space.md,
    fontSize: font.control,
    lineHeight: font.normal,
    letterSpacing: 'var(--ui-script-tracking, -0.008em)',
    overflowWrap: 'anywhere',
    opacity: { default: 0, ':is([data-visible])': 1 },
    transform: { default: `translateY(${motion.shift})`, ':is([data-visible])': 'none' },
    transitionProperty: 'opacity, transform',
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
    transitionDuration: motion.move,
    transitionTimingFunction: { default: motion.exit, ':is([data-visible])': motion.ease },
  },
  close: { paddingInline: 0, width: '2rem', minHeight: '2rem', flexShrink: 0, color: color.muted },
  live: { position: 'absolute', width: 1, height: 1, clipPath: 'inset(50%)', overflow: 'hidden' },
})
type Notice = { message: string; duration: number }
export function createToaster() {
  const [current, setCurrent] = createSignal<Notice>()
  return {
    current,
    show: (message: string, duration = 4000) => setCurrent({ message, duration }),
    dismiss: () => setCurrent(undefined),
  }
}
export type ToastProps = { toaster: ReturnType<typeof createToaster>; xstyle?: stylex.StyleXStyles }
export function Toast(props: ToastProps) {
  const current = () => props.toaster.current()
  const [hover, setHover] = createSignal<boolean>((last = false) => !!current() && last)
  const [focus, setFocus] = createSignal<boolean>((last = false) => !!current() && last)
  const [hidden, setHidden] = createSignal(false)
  onSettled(() => {
    const visibility = () => setHidden(document.hidden)
    visibility()
    document.addEventListener('visibilitychange', visibility)
    return () => document.removeEventListener('visibilitychange', visibility)
  })
  const message = createMemo<string>((last = '') => current()?.message ?? last)
  const overlay = createOverlay<HTMLDivElement>(
    () => !!current(),
    (node) => {
      if (!node.matches(':popover-open')) node.showPopover()
    },
    (node) => node.hidePopover(),
  )
  let previous: Notice | undefined
  let remaining = 0
  createEffect(
    () => ({ notice: current(), paused: hover() || focus() || hidden() }),
    ({ notice, paused }) => {
      if (notice !== previous) {
        previous = notice
        remaining = notice?.duration ?? 0
      }
      if (!notice || paused || notice.duration <= 0) return
      const start = performance.now()
      const timer = setTimeout(dismiss, remaining)
      return () => {
        clearTimeout(timer)
        remaining = Math.max(0, remaining - (performance.now() - start))
      }
    },
  )
  function dismiss() {
    props.toaster.dismiss()
  }
  return (
    <>
      <span role="status" {...stylex.attrs(styles.live)}>
        {current()?.message}
      </span>
      <Show when={overlay.mounted()}>
        <div
          ref={overlay.ref}
          popover="manual"
          onPointerEnter={(event) => {
            if (event.pointerType !== 'touch') setHover(true)
          }}
          onPointerLeave={() => setHover(false)}
          onFocusIn={() => setFocus(true)}
          onFocusOut={() => setFocus(false)}
          {...stylex.attrs(popover.surface, styles.toast, props.xstyle)}
        >
          <span aria-hidden="true">{message()}</span>
          <IconButton
            icon="close"
            size="sm"
            tone="ghost"
            label="Dismiss notification"
            xstyle={styles.close}
            onClick={dismiss}
          />
        </div>
      </Show>
    </>
  )
}
