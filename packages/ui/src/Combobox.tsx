import { nextListIndex } from './navigation'
import { Icon } from './Icon'
import * as stylex from '@stylexjs/stylex'
import {
  createMemo,
  createSignal,
  createUniqueId,
  For,
  Show,
  createEffect,
  onSettled,
} from 'solid-js'
import { control, popover } from './base'
import { Input } from './Input'
import { createAnchored } from './overlay'
import { floating } from './Popover'
import { selectControl } from './selectControl.stylex'
import { trackSelectFocus } from './pickerFocus'
import { search } from './search.stylex'
import { color, radius, space } from './tokens.stylex'

const styles = stylex.create({
  popup: {
    borderRadius: radius.md,
    width: 'anchor-size(width)',
    marginBlock: space.xs,
    maxHeight: 'min(16rem, max(100% - 1rem, 50dvh - anchor-size(height) / 2 - 1rem))',
  },
  status: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' },
  clearable: {
    paddingInlineEnd: `calc(${space.fieldInset} + 16px + ${space.sm} + var(--select-target))`,
  },
  input: {
    textOverflow: { default: 'ellipsis', ':focus': 'clip' },
    paddingInlineEnd: 'calc(var(--ui-control-padding) + 1.25rem)',
  },
  arrow: {
    position: 'absolute',
    display: 'grid',
    insetInlineEnd: 'calc(var(--ui-control-padding) - 0.25rem)',
    opacity: { default: 0.75, ':is([data-expanded])': 1 },
    top: '50%',
    transform: 'translateY(-50%)',
    color: color.muted,
    pointerEvents: 'none',
  },
})
export type ComboOption = { value: string; label: string; hint?: string; disabled?: boolean }
export type ComboboxProps = {
  label: string
  options: readonly ComboOption[]
  value?: string
  onValueChange: (value: string) => void
  placeholder?: string
  empty?: string
  clearable?: boolean
  clearLabel?: string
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
  onSettled(() => trackSelectFocus(input.ownerDocument))
  const expanded = () => open() && !props.disabled
  const selected = () => props.options.find((o) => o.value === props.value)
  const canClear = () => props.clearable && !props.disabled && !!selected()
  const results = createMemo(() => {
    const q = query()?.trim().toLowerCase()
    return q
      ? props.options.filter((o) => (o.label + ' ' + (o.hint ?? '')).toLowerCase().includes(q))
      : props.options
  })
  const activeIndex = createMemo(() => {
    const items = results()
    const value = cursor() ?? props.value
    const index = items.findIndex((item) => item.value === value && !item.disabled)
    return index < 0 ? items.findIndex((item) => !item.disabled) : index
  })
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
  const activeId = () => (expanded() && activeIndex() >= 0 ? itemId(activeIndex()) : undefined)
  createEffect(activeId, (key) => {
    if (key) input.ownerDocument.getElementById(key)?.scrollIntoView?.({ block: 'nearest' })
  })
  function choose(option: ComboOption | undefined) {
    if (!option || option.disabled || props.disabled) return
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
      choose(results()[activeIndex()])
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const items = results()
    const wasOpen = expanded()
    if (!wasOpen) {
      setOpen(true)
      const initial = selected()
      if (initial && !initial.disabled) return
    }
    const next = nextListIndex(event.key, wasOpen ? activeIndex() : -1, items.length, {
      disabled: (i) => !!items[i].disabled,
    })
    if (next !== undefined) setCursor(items[next].value)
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
            aria-disabled={item.disabled ? 'true' : undefined}
            aria-selected={item.value === props.value ? 'true' : 'false'}
            {...stylex.attrs(
              search.option,
              selectControl.option,
              item.disabled && search.disabledOption,
              activeIndex() === index() && search.active,
            )}
            onMouseDown={(e) => e.preventDefault()}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' && !item.disabled) setCursor(item.value)
            }}
            onClick={() => choose(item)}
          >
            <span aria-hidden="true" {...stylex.attrs(selectControl.checkSlot)}>
              {item.value === props.value ? (
                <Icon name="check" size={16} weight="bold" xstyle={selectControl.check} />
              ) : null}
            </span>
            <span {...stylex.attrs(selectControl.label)}>{item.label}</span>
            {item.hint ? (
              <span {...stylex.attrs(search.hint, selectControl.hint)}>{item.hint}</span>
            ) : null}
          </div>
        )}
      </For>
    </div>
  )
  return (
    <>
      <div {...stylex.attrs(search.field, selectControl.field, props.xstyle)}>
        <Input
          id={props.id}
          ref={(el) => {
            input = el
          }}
          data-ui-select=""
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
          xstyle={[selectControl.trigger, styles.input, canClear() && styles.clearable]}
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
        {canClear() ? (
          <button
            type="button"
            aria-label={props.clearLabel ?? 'Clear ' + props.label}
            {...stylex.attrs(control.focus, selectControl.icon, selectControl.clear)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              reset()
              input.focus({ preventScroll: true })
              props.onValueChange('')
            }}
          >
            <Icon name="close" size={14} />
          </button>
        ) : null}
        <span data-expanded={expanded() ? '' : undefined} {...stylex.attrs(styles.arrow)}>
          <Icon name="chevronsUpDown" size={16} />
        </span>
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
