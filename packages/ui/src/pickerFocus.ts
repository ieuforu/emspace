// Chromium and WebKit match :focus-visible on pointer clicks on native selects.
// Track the clicked picker across the blur/refocus caused by clicking its label.
export function trackPickerFocus(doc: Document, selector: string) {
  let picker: HTMLSelectElement | undefined
  function clear() {
    picker?.removeAttribute('data-pointer-picker')
    picker = undefined
  }
  function pointer(event: PointerEvent) {
    if (event.button !== 0 || !(event.target instanceof Element)) return
    clear()
    const control = event.target.closest('label')?.control ?? event.target
    if (control instanceof HTMLSelectElement && control.matches(selector)) {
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

// A form can contain many selects. Share one pair of listeners per document.
const trackers = new WeakMap<Document, { count: number; dispose: () => void }>()

export function trackSelectFocus(doc: Document) {
  const tracker = trackers.get(doc) ?? {
    count: 0,
    dispose: trackPickerFocus(doc, '[data-ui-select]'),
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
