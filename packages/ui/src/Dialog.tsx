import * as stylex from '@stylexjs/stylex'
import { createUniqueId, type ParentProps, Show } from 'solid-js'
import { typography } from './base'
import { IconButton } from './Icon'
import { createOverlay } from './overlay'
import { shadow, color, font, motion, radius, space } from './tokens.stylex'

const styles = stylex.create({
  dialog: {
    boxSizing: 'border-box',
    containerType: 'inline-size',
    // On small screens, let enlarged text use the space instead of scaling both gutters.
    width: 'min(26rem, 100% - min(2rem, 32px))',
    maxWidth: '100%',
    maxHeight: 'calc(100dvh - min(2rem, 32px))',
    overflow: 'auto',
    overscrollBehavior: 'contain',
    padding: { default: space.xl, '@media (max-width:26rem)': 'min(1rem, 16px)' },
    color: color.text,
    backgroundColor: color.panel,
    backdropFilter: 'var(--ui-blur)',
    borderRadius: radius.lg,
    borderWidth: 0,
    boxShadow: 'inset 0 0 0 1px ' + color.line + ', ' + shadow.modal,
    '@media (forced-colors: active)': { outline: '1px solid CanvasText' },
    '--dialog-time': motion.dialog,
    '--dialog-opacity': { default: '0', ':is([data-visible])': '1' },
    opacity: 'var(--dialog-opacity)',
    transform: {
      default: `translateY(${motion.shift}) scale(0.985)`,
      ':is([data-visible])': 'none',
    },
    transitionProperty: 'opacity, transform',
    '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
    transitionDuration: 'var(--dialog-time)',
    transitionTimingFunction: { default: motion.exit, ':is([data-visible])': motion.ease },
    '::backdrop': {
      backgroundColor: color.scrim,
      opacity: 'var(--dialog-opacity)',
      transitionProperty: 'opacity',
      transitionDuration: 'var(--dialog-time)',
      transitionTimingFunction: motion.ease,
      '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
    },
  },
  drawer: {
    margin: 0,
    marginInlineStart: 'auto',
    maxWidth: '100%',
    width: 'min(26rem,100%)',
    height: '100dvh',
    maxHeight: '100dvh',
    borderRadius: 0,
    transform: {
      default: 'translateX(100%)',
      ':dir(rtl):not([data-visible])': 'translateX(-100%)',
      ':is([data-visible])': 'none',
    },
    '--dialog-time': motion.drawer,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'min(0.5rem, 8px)',
    marginBottom: 'min(1rem, 16px)',
  },
  title: {
    overflowWrap: 'anywhere',
    fontSize: { default: font.lg, '@container (min-width: 20rem)': font.heading },
    lineHeight: '1.625rem',
  },
  close: {
    minWidth: { default: '2rem', '@media (pointer: coarse)': '2.75rem' },
    minHeight: { default: '2rem', '@media (pointer: coarse)': '2.75rem' },
    marginInlineEnd: '-0.25rem',
    paddingInline: 0,
    color: color.muted,
  },
})

export type DialogProps = ParentProps<{
  open: boolean
  title: string
  onClose: () => void
  closeLabel?: string
  xstyle?: stylex.StyleXStyles
}>

export function Dialog(props: DialogProps) {
  return <Modal {...props} />
}
export type DrawerProps = DialogProps
export function Drawer(props: DrawerProps) {
  return <Modal {...props} drawer />
}

function preparePageScrim(dialog: HTMLDialogElement, drawer: boolean) {
  const doc = dialog.ownerDocument
  const view = doc.defaultView
  // A nested dialog needs a native backdrop above the previous top-layer dialog.
  if (!view?.CSS?.supports('-webkit-touch-callout', 'none') || doc.querySelector(':modal')) {
    delete dialog.dataset.uiPageScrim
    return
  }
  dialog.dataset.uiPageScrim = drawer ? 'drawer' : 'dialog'

  // iOS may pan the page to focus a field despite overflow: hidden.
  const {
    scrollX,
    scrollY,
    innerWidth,
    location: { href },
  } = view
  return () => {
    if (view.location.href !== href || view.innerWidth !== innerWidth) return
    if (view.scrollX !== scrollX || view.scrollY !== scrollY) {
      view.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' })
    }
  }
}

function Modal(props: DialogProps & { drawer?: boolean }) {
  const titleId = createUniqueId()
  let restoreScroll: (() => void) | undefined
  const overlay = createOverlay<HTMLDialogElement>(
    () => props.open,
    (dialog) => {
      if (!dialog.open) {
        restoreScroll = preparePageScrim(dialog, !!props.drawer)
        dialog.showModal()
      } else if (!dialog.contains(dialog.ownerDocument.activeElement)) {
        // Reversing an inert exit leaves the same native dialog open but unfocused.
        const first =
          dialog.querySelector<HTMLElement>('[autofocus]') ?? dialog.querySelector('button')
        first?.focus({ preventScroll: true })
      }
    },
    (dialog) => {
      dialog.close()
      restoreScroll?.()
      restoreScroll = undefined
    },
  )
  return (
    <Show when={overlay.mounted()}>
      <dialog
        data-ui-modal=""
        ref={overlay.ref}
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault()
          if (props.open) props.onClose()
        }}
        onClose={(event) => {
          const dialog = event.currentTarget
          if (dialog.isConnected && !dialog.open && props.open) props.onClose()
        }}
        {...stylex.attrs(styles.dialog, props.drawer && styles.drawer, props.xstyle)}
      >
        <div {...stylex.attrs(styles.header)}>
          <h2 id={titleId} {...stylex.attrs(typography.heading, styles.title)}>
            {props.title}
          </h2>
          <IconButton
            icon="close"
            size="sm"
            tone="ghost"
            xstyle={styles.close}
            label={props.closeLabel ?? 'Close'}
            onClick={() => props.onClose()}
          />
        </div>
        {props.children}
      </dialog>
    </Show>
  )
}
