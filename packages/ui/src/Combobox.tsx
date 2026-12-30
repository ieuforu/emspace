import { nextListIndex } from './navigation'
import { Icon } from './Icon'
import * as stylex from '@stylexjs/stylex'
import { createMemo, createSignal, createUniqueId, For, Show, createEffect } from 'solid-js'
import { popover } from './base'
import { Input } from './Input'
import { createAnchored } from './overlay'
import { floating } from './Popover'
import { search } from './search.stylex'
import { color, radius, space } from './tokens.stylex'

const styles = stylex.create({
  popup: {
    borderRadius: radius.md,
    width: 'anchor-size(width)',
    maxHeight: 'min(16rem, max(100% - 1rem, 50dvh - anchor-size(height) / 2 - 1rem))',
  },
  status: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' },
  check: { color: color.accent },
  input: { paddingInlineEnd: 'calc(var(--ui-control-padding) + 1.25rem)' },
  arrow: {
    position: 'absolute',
    insetInlineEnd: space.fieldInset,
    top: '50%',
    transform: 'translateY(-50%)',
    color: color.muted,
    pointerEvents: 'none',
  },
})
export type ComboOption = { value: string; label: string; hint?: string }
export type ComboboxProps = {
  label: string
  options: readonly ComboOption[]
  value?: string
  onValueChange: (value: string) => void
  placeholder?: string
  empty?: string
  disabled?: boolean
  name?: string
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: 'true' | 'false'
  xstyle?: stylex.StyleXStyles
}
export function Combobox(props: ComboboxProps) {
  const id = createUniqueId()
  const [open, setOpen] = createSignal(false)
  const [query, setQuery] = createSignal<string>()
  const [cursor, setCursor] = createSignal<string>()
  let input!: HTMLInputElement
  const expanded = () => open() && !props.disabled
  const selected = () => props.options.find((o) => o.value === props.value)
  const results = createMemo(() => {
    const q = query()?.trim().toLowerCase()
    return q
      ? props.options.filter((o) => (o.label + ' ' + (o.hint ?? '')).toLowerCase().includes(q))
      : props.options
  })
  const active = createMemo(
    () => results().find((o) => o.value === (cursor() ?? props.value)) ?? results()[0],
  )
  function reset() {
    setQuery(undefined)
    setCursor(undefined)
    setOpen(false)
  }
  createEffect(
    () => props.disabled,
    (disabled) => {
      if (disabled) reset()
    },
  )
  const overlay = createAnchored(expanded, () => input, reset)
  const itemId = (index: number) => id + '-option-' + index
  const activeId = () => (expanded() && active() ? itemId(results().indexOf(active())) : undefined)
  createEffect(activeId, (key) => {
    if (key) input.ownerDocument.getElementById(key)?.scrollIntoView?.({ block: 'nearest' })
  })
  function choose(option: ComboOption) {
    reset()
    props.onValueChange(option.value)
  }
  function key(event: KeyboardEvent) {
    if (event.isComposing || event.keyCode === 229) return
    if (event.key === 'Escape' && open()) {
      event.preventDefault()
      event.stopPropagation()
      reset()
      return
    }
    if (event.key === 'Tab') {
      reset()
      return
    }
    if (event.key === 'Enter' && expanded()) {
      event.preventDefault()
      if (active()) choose(active())
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const items = results()
    if (!expanded()) {
      setOpen(true)
      setCursor(selected()?.value ?? items.at(event.key === 'ArrowDown' ? 0 : -1)?.value)
    } else if (items.length) {
      const next = nextListIndex(event.key, items.indexOf(active()), items.length)
      if (next !== undefined) setCursor(items[next].value)
    }
  }
  const options = () => (
    <div
      id={id}
      ref={overlay.ref}
      role="listbox"
      aria-label={props.label}
      popover="manual"
      {...stylex.attrs(
        popover.anchored,
        popover.surface,
        floating.panel,
        search.options,
        styles.popup,
      )}
    >
      <For
        each={results()}
        fallback={
          <div
            role="option"
            aria-disabled="true"
            aria-selected="false"
            {...stylex.attrs(search.option, search.emptyRow)}
          >
            {props.empty ?? 'No results'}
          </div>
        }
      >
        {(item, index) => (
          <div
            id={itemId(index())}
            role="option"
            aria-selected={item.value === props.value ? 'true' : 'false'}
            {...stylex.attrs(search.option, active() === item ? search.active : null)}
            onMouseDown={(e) => e.preventDefault()}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') setCursor(item.value)
            }}
            onClick={() => choose(item)}
          >
            {item.label}
            {item.hint || item.value === props.value ? (
              <span {...stylex.attrs(search.hint)}>
                {item.hint}{' '}
                {item.value === props.value ? (
                  <Icon name="check" size={16} xstyle={styles.check} />
                ) : null}
              </span>
            ) : null}
          </div>
        )}
      </For>
    </div>
  )
  return (
    <>
      <div {...stylex.attrs(search.field, props.xstyle)}>
        <Input
          id={props.id}
          ref={(el) => {
            input = el
          }}
          role="combobox"
          aria-describedby={props['aria-describedby']}
          aria-invalid={props['aria-invalid']}
          aria-label={props.label}
          aria-autocomplete="list"
          aria-controls={expanded() ? id : undefined}
          aria-expanded={expanded() ? 'true' : 'false'}
          aria-activedescendant={activeId()}
          autocomplete="off"
          disabled={props.disabled}
          placeholder={props.placeholder ?? 'Search…'}
          value={query() ?? selected()?.label ?? ''}
          xstyle={styles.input}
          onClick={() => {
            if (!open()) {
              input.select()
              setOpen(true)
            }
          }}
          onFocus={() => {
            input.select()
          }}
          onInput={(e) => {
            setQuery(e.currentTarget.value)
            setCursor(undefined)
            setOpen(true)
          }}
          onKeyDown={key}
        />
        <Icon name="chevronDown" size={16} xstyle={styles.arrow} />
        <span aria-live="polite" {...stylex.attrs(styles.status)}>
          {expanded() && results().length === 0 ? (props.empty ?? 'No matching options') : ''}
        </span>
        {props.name ? (
          <input
            type="hidden"
            name={props.name}
            value={props.value ?? ''}
            disabled={props.disabled}
          />
        ) : null}
      </div>
      <Show when={overlay.mounted()}>{options()}</Show>
    </>
  )
}
