import { createEffect, createMemo, createSignal } from 'solid-js'

// A reversed transition rejects its old finished promise. Ignore that exit once
// the owner reopens, and never wait for independent animations on the content.
export function exitOverlay(node: HTMLElement, hide: () => void) {
  node.removeAttribute('data-visible')
  const transitions = (node.getAnimations?.() ?? []).filter(
    (animation) =>
      'transitionProperty' in animation &&
      (animation.transitionProperty === 'opacity' || animation.transitionProperty === 'transform'),
  )
  if (!transitions.length) {
    hide()
    return
  }
  let current = true
  void Promise.allSettled(transitions.map((animation) => animation.finished)).then(() => {
    if (current) hide()
  })
  return () => {
    current = false
  }
}

// The native top layer must stay active until the exit transition has finished.
export function createOverlay<T extends HTMLElement>(
  open: () => boolean,
  show: (element: T) => void | (() => void),
  hide: (element: T) => void,
) {
  const active = createMemo(open)
  // Opening always clears a past exit. A closed overlay remains mounted until
  // its actual DOM transitions finish, even when the open signal is already false.
  const [exited, setExited] = createSignal<boolean>((done = true) => !active() && done)
  let element: T | undefined

  createEffect(active, (visible) => {
    const node = element
    if (!node?.isConnected) return
    if (visible) {
      node.inert = false
      const cleanup = show(node)
      // Resolve the initial style after showModal/showPopover, before transitioning in.
      void getComputedStyle(node).opacity
      node.setAttribute('data-visible', '')
      return cleanup
    }

    node.inert = true
    return exitOverlay(node, () => {
      hide(node)
      element = undefined
      setExited(true)
    })
  })

  return {
    mounted: () => !exited(),
    ref: (node: T) => {
      element = node
    },
  }
}

export function createAnchored(
  open: () => boolean,
  trigger: () => HTMLElement,
  close: () => void,
  focus?: (node: HTMLDivElement) => void,
) {
  return createOverlay<HTMLDivElement>(
    open,
    (node) => {
      const anchor = trigger()
      const owner = node.ownerDocument
      if (!node.matches(':popover-open')) node.showPopover({ source: anchor })
      const outside = (event: Event) => {
        const path = event.composedPath()
        if (!path.includes(node) && !path.includes(anchor)) close()
      }
      owner.addEventListener('pointerdown', outside, true)
      owner.addEventListener('focusin', outside, true)
      focus?.(node)
      return () => {
        owner.removeEventListener('pointerdown', outside, true)
        owner.removeEventListener('focusin', outside, true)
      }
    },
    (node) => {
      if (node.matches(':popover-open')) node.hidePopover()
    },
  )
}
