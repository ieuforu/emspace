// Chromium and WebKit match :focus-visible on pointer clicks on native selects.
// Track the clicked picker across the blur/refocus caused by clicking its label.
export function trackPickerFocus() {
  let picker: HTMLSelectElement | undefined
  function clear() {
    picker?.removeAttribute('data-pointer-picker')
    picker = undefined
  }
  function pointer(event: PointerEvent) {
    if (event.button !== 0 || !(event.target instanceof Element)) return
    clear()
    const control = event.target.closest('label')?.control ?? event.target
    if (control instanceof HTMLSelectElement && control.matches('[data-picker]')) {
      picker = control
      picker.setAttribute('data-pointer-picker', '')
    }
  }
  function keyboard(event: KeyboardEvent) {
    if (!['Escape', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) clear()
  }
  document.addEventListener('pointerdown', pointer, true)
  document.addEventListener('keydown', keyboard, true)
  return () => {
    document.removeEventListener('pointerdown', pointer, true)
    document.removeEventListener('keydown', keyboard, true)
    clear()
  }
}
