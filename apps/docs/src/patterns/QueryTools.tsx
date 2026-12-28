import * as stylex from '@stylexjs/stylex'
import { createUniqueId, For, Show } from 'solid-js'
import { Button, Icon, IconButton, Input, nextListIndex, Popover } from 'emspace'

const styles = stylex.create({
  field: { position: 'relative', minWidth: 0 },
  input: { paddingInlineStart: 'calc(16px + 1rem)', paddingInlineEnd: '0.25rem' },
  filled: { paddingInlineEnd: 'var(--ui-control-height)' },
  trigger: {
    paddingInline: {
      default: 'var(--ui-control-padding)',
      '@container (max-width: 24rem)': '0.5rem',
    },
  },
  chevron: { display: { default: 'inline', '@container (max-width: 19rem)': 'none' } },
  search: {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    insetInlineStart: '0.5rem',
    color: 'var(--ui-muted)',
  },
  clear: {
    position: 'absolute',
    insetInlineEnd: '0.125rem',
    top: '0.125rem',
    bottom: '0.125rem',
    minHeight: 0,
    width: 'calc(var(--ui-control-height) - 0.25rem)',
  },
  menu: {
    padding: '0.25rem',
    display: 'grid',
    width: 'min(13rem, 100dvw - 1rem)',
  },
  option: { justifyContent: 'space-between', paddingInline: '0.75rem' },
  active: { color: 'var(--ui-accent)', backgroundColor: 'var(--ui-tint)' },
})

export function QueryInput(props: {
  label: string
  value: string
  onChange: (value: string) => void
  onAccept: () => void
  placeholder?: string
  ref?: (node: HTMLInputElement) => void
}) {
  let input!: HTMLInputElement
  function clear() {
    props.onChange('')
    input.focus()
  }
  return (
    <div {...stylex.attrs(styles.field)}>
      <Input
        role="searchbox"
        aria-label={props.label}
        placeholder={props.placeholder ?? props.label}
        autocomplete="off"
        value={props.value}
        ref={(node) => {
          input = node
          props.ref?.(node)
        }}
        onInput={(event) => props.onChange(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.isComposing || event.keyCode === 229) return
          if (event.key === 'Escape' && props.value) {
            event.preventDefault()
            event.stopPropagation()
            clear()
          } else if (event.key === 'Enter' || event.key === 'ArrowDown') {
            event.preventDefault()
            props.onAccept()
          }
        }}
        xstyle={[styles.input, !!props.value && styles.filled]}
      />
      <Icon name="search" size={16} xstyle={styles.search} />
      <Show when={props.value}>
        <IconButton icon="close" label="Clear search" xstyle={styles.clear} onClick={clear} />
      </Show>
    </div>
  )
}

export function FilterMenu(props: {
  label: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}) {
  const valueId = createUniqueId()
  const buttons = new Map<string, HTMLButtonElement>()
  return (
    <Popover
      label={props.label}
      triggerStyle={styles.trigger}
      aria-describedby={valueId}
      trigger={
        <>
          <span id={valueId}>{props.value}</span>
          <Icon name="chevronDown" size={14} xstyle={styles.chevron} />
        </>
      }
      xstyle={styles.menu}
    >
      {(close) => (
        <For each={props.options}>
          {(option, index) => (
            <Button
              tone="ghost"
              ref={(node) => {
                buttons.set(option, node)
              }}
              aria-pressed={option === props.value ? 'true' : 'false'}
              data-initial-focus={option === props.value ? '' : undefined}
              xstyle={[styles.option, option === props.value && styles.active]}
              onClick={() => {
                props.onChange(option)
                close()
              }}
              onKeyDown={(event) => {
                const next = nextListIndex(event.key, index(), props.options.length)
                if (next === undefined) return
                event.preventDefault()
                buttons.get(props.options[next])?.focus()
              }}
            >
              {option}
              {option === props.value ? <Icon name="check" size={16} /> : null}
            </Button>
          )}
        </For>
      )}
    </Popover>
  )
}
