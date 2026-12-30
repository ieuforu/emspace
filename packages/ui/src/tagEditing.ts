export type TagValues = {
  value: readonly string[]
  onValueChange: (tags: string[]) => void
  disabled?: boolean
  maxTags?: number
}

const separator = /[,，;；、\r\n\t]/

export function commitTags(props: TagValues, input: HTMLInputElement, text = input.value) {
  if (props.disabled || !text) return
  const tags = new Set(props.value)
  const initial = tags.size
  const overflow = new Set<string>()
  for (const part of text.split(separator)) {
    const tag = part.trim()
    if (!tag || tags.has(tag)) continue
    if (props.maxTags !== undefined && tags.size >= props.maxTags) overflow.add(tag)
    else tags.add(tag)
  }
  // Keep any excess in the editable draft so a long paste never loses data.
  input.value = [...overflow].join(', ')
  if (tags.size !== initial) props.onValueChange([...tags])
}

export function pasteTags(props: TagValues, input: HTMLInputElement, text: string) {
  if (props.disabled || !separator.test(text)) return false
  const { value, selectionStart, selectionEnd } = input
  commitTags(
    props,
    input,
    value.slice(0, selectionStart ?? 0) + text + value.slice(selectionEnd ?? value.length),
  )
  return true
}

// The textbox is the only tab stop. Directional keys move real focus to the
// remove buttons so screen readers announce the exact tag before deletion.
export function tagKey(
  props: TagValues,
  input: HTMLInputElement,
  target: EventTarget | null,
  key: string,
) {
  if (props.disabled) return false
  if (target === input) {
    if (separator.test(key) || (key === 'Enter' && input.value !== '')) {
      commitTags(props, input)
      return true
    }
    if (input.selectionStart !== 0 || input.selectionEnd !== 0) return false
  } else if (target instanceof HTMLButtonElement) {
    if (key === 'Backspace' || key === 'Delete') {
      target.click()
      return true
    }
    if (key === 'Escape') {
      input.focus()
      return true
    }
  } else return false
  if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Backspace') return false
  const rtl = input.matches(':dir(rtl)')
  const previous = key === 'Backspace' || key === (rtl ? 'ArrowRight' : 'ArrowLeft')
  if (target === input && !previous) return false
  const buttons = input.closest('[data-tag-input]')?.querySelectorAll('button')
  if (!buttons?.length) return false
  const index =
    target === input ? buttons.length : Array.from(buttons).indexOf(target as HTMLButtonElement)
  const next = previous ? Math.max(0, index - 1) : index + 1
  const destination = buttons[next] ?? input
  destination.focus()
  return true
}
