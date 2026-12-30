import * as stylex from '@stylexjs/stylex'
import { For, createSignal, onCleanup, type ParentProps } from 'solid-js'
import {
  Menu as Root,
  MenuContent,
  MenuContextTrigger,
  MenuItem as Action,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from '@ui-sdk/solid/menu'
import { control, popover } from './base'
import { buttonAttrs } from './Button'
import { Icon } from './Icon'
import { color, font, radius, space } from './tokens.stylex'

const styles = stylex.create({
  panel: {
    // data-side follows collision flips. Bottom uses the shared downward entry.
    ':is([data-side="top"]):is([data-starting-style], [data-ending-style])': {
      translate: '0 calc(0.5 * var(--ui-shift))',
    },
    ':is([data-side="right"]):is([data-starting-style], [data-ending-style])': {
      translate: 'calc(-0.5 * var(--ui-shift)) 0',
    },
    ':is([data-side="left"]):is([data-starting-style], [data-ending-style])': {
      translate: 'calc(0.5 * var(--ui-shift)) 0',
    },
    width: 'max-content',
    minWidth: 'min(18.75rem, 100dvw - 1rem)',
    padding: space.icon,
    scrollPaddingBlock: space.icon,
    borderRadius: radius.md,
    fontFamily: font.family,
    fontSize: font.control,
    textAlign: 'start',
  },
  heading: {
    paddingInline: space.sm,
    paddingBlock: space.sm,
    fontSize: font.xs,
    color: color.muted,
    fontWeight: 550,
  },
  hint: {
    marginInlineStart: 'auto',
    fontFamily: font.mono,
    fontSize: font.xs,
    color: color.muted,
    ':is([data-icon="chevronRight"]):dir(rtl)': { scale: '-1 1' },
  },
  item: {
    display: 'flex',
    justifyContent: 'start',
    overflowWrap: 'anywhere',
    textAlign: 'start',
    paddingInline: space.sm,
    borderRadius: `max(0px, ${radius.md} - ${space.icon})`,
    fontWeight: 400,
    outlineOffset: -2,
    color: { default: color.text, ':is([aria-disabled="true"])': color.muted },
    ':is(:focus,[data-highlighted],[aria-expanded="true"])': { backgroundColor: color.tint },
    ':is([aria-disabled="true"])': { cursor: 'not-allowed', opacity: 0.65 },
  },
  region: {
    minWidth: 0,
    borderRadius: radius.md,
    WebkitTouchCallout: 'none',
    userSelect: 'none',
    WebkitUserSelect: 'none',
  },
  row: { display: 'flex', alignItems: 'center', gap: space.sm, minWidth: 0, maxWidth: '100%' },
  more: { paddingInline: space.sm, letterSpacing: '0.08em' },
})
export type MenuItem = { label: string; disabled?: boolean } & (
  | { onSelect: () => void; shortcut?: string }
  | { items: readonly MenuItem[] }
)
export type MenuGroup = { group: string; items: readonly MenuItem[] }
export type MenuProps = {
  label: string
  items: readonly (MenuItem | MenuGroup)[]
  xstyle?: stylex.StyleXStyles
}
export type ContextMenuProps = ParentProps<MenuProps & { disabled?: boolean }>

function available(item: MenuItem | MenuGroup): boolean {
  return (
    !('disabled' in item && item.disabled) && (!('items' in item) || item.items.some(available))
  )
}

// Shortcuts belong to the current level, never to the document or a parent menu.
function shortcut(e: KeyboardEvent & { currentTarget: HTMLElement }) {
  if (
    e.key.length !== 1 ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.isComposing ||
    e.keyCode === 229 ||
    e.defaultPrevented
  )
    return
  const menu = e.currentTarget
  if (!(e.target instanceof Element) || e.target.closest('[role="menu"]') !== menu) return
  const action = Array.from(
    menu.querySelectorAll<HTMLElement>('[data-shortcut]:not([aria-disabled="true"])'),
  ).find(
    (node) =>
      node.closest('[role="menu"]') === menu &&
      node.dataset.shortcut?.toLowerCase() === e.key.toLowerCase(),
  )
  if (action) {
    e.preventDefault()
    e.stopPropagation()
    action.click()
  }
}
const row = () => stylex.attrs(control.base, control.action, control.focus, styles.item)
function entry(item: MenuItem) {
  if ('items' in item) {
    // Side-by-side menus can clip when the parent is near the middle of a phone.
    const narrow = globalThis.matchMedia?.('(max-width: 36rem)')
    const [stacked, setStacked] = createSignal(narrow?.matches)
    const update = () => setStacked(narrow?.matches)
    narrow?.addEventListener('change', update)
    onCleanup(() => narrow?.removeEventListener('change', update))
    return (
      <MenuSub>
        <MenuSubTrigger disabled={!available(item)} {...row()}>
          {item.label}
          <Icon name={stacked() ? 'chevronDown' : 'chevronRight'} size={16} xstyle={styles.hint} />
        </MenuSubTrigger>
        <MenuSubContent
          side={stacked() ? 'bottom' : undefined}
          align="start"
          onKeyDown={shortcut}
          aria-label={item.label}
          sideOffset={5}
          {...stylex.attrs(popover.surface, popover.popup, styles.panel)}
        >
          <For each={item.items}>{entry}</For>
        </MenuSubContent>
      </MenuSub>
    )
  }
  return (
    <Action
      label={item.label}
      disabled={item.disabled}
      data-shortcut={item.shortcut}
      aria-keyshortcuts={item.shortcut}
      onSelect={() => item.onSelect()}
      {...row()}
    >
      {item.label}
      {item.shortcut ? (
        <span aria-hidden="true" {...stylex.attrs(styles.hint)}>
          {item.shortcut}
        </span>
      ) : null}
    </Action>
  )
}
function Items(props: MenuProps) {
  return (
    <MenuContent
      onKeyDown={shortcut}
      aria-label={props.label}
      sideOffset={5}
      align="start"
      {...stylex.attrs(popover.surface, popover.popup, styles.panel, props.xstyle)}
    >
      <For each={props.items}>
        {(item) =>
          'group' in item ? (
            <div role="group" aria-label={item.group}>
              <div aria-hidden="true" {...stylex.attrs(styles.heading)}>
                {item.group}
              </div>
              <For each={item.items}>{entry}</For>
            </div>
          ) : (
            entry(item)
          )
        }
      </For>
    </MenuContent>
  )
}

export function Menu(props: MenuProps) {
  return (
    <Root modal={false} itemShortcuts={false}>
      <MenuTrigger disabled={!props.items.some(available)} {...buttonAttrs('secondary', 'md')}>
        {props.label}
        <Icon name="chevronDown" size={16} />
      </MenuTrigger>
      <Items {...props} />
    </Root>
  )
}

export function ContextMenu(props: ContextMenuProps) {
  const disabled = () => props.disabled || !props.items.some(available)
  return (
    <Root modal={false} itemShortcuts={false}>
      <div {...stylex.attrs(styles.row)}>
        <MenuContextTrigger
          onKeyDown={(event) => {
            // Not every platform synthesizes contextmenu for the keyboard shortcut.
            if (
              disabled() ||
              event.defaultPrevented ||
              event.target !== event.currentTarget ||
              event.isComposing
            )
              return
            if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
              event.preventDefault()
              event.currentTarget.dispatchEvent(
                new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
              )
            }
          }}
          role="group"
          aria-label={props.label}
          tabindex={disabled() ? -1 : 0}
          disabled={disabled()}
          {...stylex.attrs(control.focus, styles.region)}
        >
          {props.children}
        </MenuContextTrigger>
        <MenuTrigger
          aria-label={props.label}
          disabled={disabled()}
          {...buttonAttrs('ghost', 'md', styles.more)}
        >
          <span aria-hidden="true">•••</span>
        </MenuTrigger>
      </div>
      <Items {...props} />
    </Root>
  )
}
