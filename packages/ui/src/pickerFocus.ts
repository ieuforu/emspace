import { onSettled } from 'solid-js'

// A pointer click can retain :focus-visible after using the keyboard on the same control.
// Track the clicked picker across the blur/refocus caused by clicking its label.
export function trackPickerFocus(doc: Document, selector: string) {
  let picker: Element | undefined
  function clear() {
    picker?.removeAttribute('data-pointer-picker')
    picker = undefined
  }
  function pointer(event: PointerEvent) {
    if (event.button !== 0 || !(event.target instanceof Element)) return
    clear()
    const control = event.target.closest('label')?.control ?? event.target
    if (control.matches(selector)) {
      picker = control
      picker.setAttribute('data-pointer-picker', '')
    }
  }
  function keyboard(event: KeyboardEvent) {
    if (!['Escape', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) clear()
  }
  doc.addEventListener('pointerdown', pointer, true)
  doc.addEventListener('keydown', keyboard, true)
  return () => {
    doc.removeEventListener('pointerdown', pointer, true)
    doc.removeEventListener('keydown', keyboard, true)
    clear()
  }
}

// Share one pair of listeners per document across select, radio, checkbox, switch and range.
const trackers = new WeakMap<Document, { count: number; dispose: () => void }>()

export function trackSelectFocus(doc: Document) {
  const tracker = trackers.get(doc) ?? {
    count: 0,
    dispose: trackPickerFocus(doc, '[data-ui-select], [data-ui-choice]'),
  }
  trackers.set(doc, tracker)
  tracker.count++
  return () => {
    if (--tracker.count === 0) {
      tracker.dispose()
      trackers.delete(doc)
    }
  }
}

export function createChoiceRef() {
  let input: HTMLInputElement
  onSettled(() => trackSelectFocus(input.ownerDocument))
  return (node: HTMLInputElement) => {
    input = node
  }
}
