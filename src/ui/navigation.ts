import { createMemo, createSignal } from 'solid-js'

export type NavigationOptions = {
  orientation?: 'vertical' | 'horizontal'
  rtl?: boolean
  loop?: boolean
  disabled?: (index: number) => boolean
}

// Return undefined when the caller should keep the key's native behavior.
export function nextListIndex(
  key: string,
  current: number,
  count: number,
  options: NavigationOptions = {},
): number | undefined {
  if (!Number.isSafeInteger(count) || count <= 0) return
  const horizontal = options.orientation === 'horizontal'
  const forward = horizontal ? (options.rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown'
  const back = horizontal ? (options.rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp'
  if (key !== forward && key !== back && key !== 'Home' && key !== 'End') return
  const delta = key === back || key === 'End' ? -1 : 1
  const fromEdge = key === 'Home' || key === 'End' || current < 0 || current >= count
  let index = fromEdge ? (delta === 1 ? 0 : count - 1) : current + delta
  for (let i = 0; i < count; i++, index += delta) {
    if (index < 0 || index >= count) {
      if (options.loop === false) return
      index = (index + count) % count
    }
    if (!options.disabled?.(index)) return index
  }
}

export type SelectionOptions<T> = {
  items: () => readonly T[]
  key: (item: T) => string
  value?: () => string | undefined
  onChange?: (value: string) => void
  disabled?: (item: T) => boolean
}

// Identity is a stable key, not an index. The external value, when supplied,
// stays authoritative until the owner accepts a proposed change.
export function createSelection<T>(options: SelectionOptions<T>) {
  const [local, setLocal] = createSignal<string>()
  const index = createMemo(() => {
    const items = options.items()
    const key = options.value?.() ?? local()
    const match = items.findIndex((item) => options.key(item) === key && !options.disabled?.(item))
    return match < 0 ? items.findIndex((item) => !options.disabled?.(item)) : match
  })
  const current = () => options.items()[index()] as T | undefined
  function select(item: T) {
    if (options.disabled?.(item)) return
    const key = options.key(item)
    if (index() >= 0 && options.key(options.items()[index()]) === key) return
    if (options.value?.() === undefined) setLocal(key)
    options.onChange?.(key)
  }
  function move(key: string, navigation: Omit<NavigationOptions, 'disabled'> = {}) {
    const items = options.items()
    const next = nextListIndex(key, index(), items.length, {
      ...navigation,
      disabled: (i) => !!options.disabled?.(items[i]),
    })
    if (next !== undefined) select(items[next])
    return next
  }
  return { index, current, select, move }
}
