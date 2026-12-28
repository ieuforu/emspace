import * as stylex from '@stylexjs/stylex'
import { createSignal, For, Show } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { Button, nextListIndex, Text, Textarea } from '../ui'
import { typography } from '../ui/base'
import { color, font, height, radius, space } from '../ui/tokens.stylex'

const styles = stylex.create({
  editor: {
    minWidth: 0,
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'auto 1fr auto',
    gap: space.md,
    padding: { default: 'min(1rem, 5cqi)', '@container (min-width: 45rem)': space.xl },
  },
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  toolbar: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space.xs, minWidth: 0 },
  format: {
    paddingInline: 0,
    minWidth: 'max(2rem, var(--ui-control-height))',
    minHeight: 'max(2rem, var(--ui-control-height))',
    fontSize: font.md,
    '@media (pointer: coarse)': { minHeight: '2.75rem', minWidth: 'min(2.75rem, 26cqi)' },
  },
  italic: { fontFamily: 'var(--ui-font-serif)', fontStyle: 'italic', fontSize: font.lg },
  code: { fontFamily: font.mono, fontSize: font.sm, letterSpacing: '-0.08em' },
  switch: { minWidth: 'max(5rem, 7ch + 1rem)', paddingInline: space.sm, whiteSpace: 'nowrap' },
  actions: { marginInlineStart: 'auto' },
  text: {
    paddingInline: 'min(1rem, 5cqi)',
    paddingBlock: space.md,
    fontSize: { default: font.section, '@media (pointer: fine)': font.md },
    lineHeight: 1.6,
    minHeight: '13rem',
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-wrap',
    margin: 0,
    boxSizing: 'border-box',
    borderRadius: radius.sm,
    backgroundColor: color.page,
  },
  preview: {
    boxShadow: 'inset 0 0 0 1px ' + color.line,
    overflowY: 'auto',
    maxHeight: 'min(28rem, 60dvh)',
  },
  inlineCode: {
    backgroundColor: color.tint,
    paddingInline: space.xs,
    fontFamily: font.mono,
    fontSize: '0.9em',
    borderRadius: radius.xs,
  },
  status: { minHeight: height.sm, display: 'flex', alignItems: 'center' },
})

const formats = [
  { label: 'Bold', mark: '**', key: 'b', icon: () => <b>B</b> },
  {
    label: 'Italic',
    mark: '_',
    key: 'i',
    icon: () => <span {...stylex.attrs(styles.italic)}>I</span>,
  },
  {
    label: 'Code',
    mark: '`',
    key: 'e',
    icon: () => <span {...stylex.attrs(styles.code)}>&lt;/&gt;</span>,
  },
] as const

// This preview recognizes only the three inline marks offered by the toolbar.
// Keep all user text in text nodes, including literal HTML.
function preview(text: string, depth = 0): JSX.Element {
  if (depth === formats.length) return text
  const result: JSX.Element[] = []
  let start = 0
  for (const match of text.matchAll(/(\*\*|_|`)([\s\S]+?)\1/g)) {
    result.push(text.slice(start, match.index))
    const [, mark, content] = match
    if (mark === '`') result.push(<code {...stylex.attrs(styles.inlineCode)}>{content}</code>)
    else if (mark === '_') result.push(<em>{preview(content, depth + 1)}</em>)
    else result.push(<strong>{preview(content, depth + 1)}</strong>)
    start = match.index + match[0].length
  }
  result.push(text.slice(start))
  return result
}

export function NoteEditor(props: {
  title: string
  value: string
  dirty: boolean
  saved: boolean
  onChange: (value: string) => void
  onRevert: () => void
  onSave: () => void
}) {
  const [reading, setReading] = createSignal(false)
  const [cursor, setCursor] = createSignal(0)
  const tools = new Map<string, HTMLButtonElement>()
  let area!: HTMLTextAreaElement

  function format(mark: string) {
    const { value, selectionStart: start, selectionEnd: end } = area
    const selected = value.slice(start, end)
    const wrapped =
      start >= mark.length &&
      value.startsWith(mark, start - mark.length) &&
      value.startsWith(mark, end)
    const span = selected || 'text'
    if (wrapped) {
      area.setRangeText(selected, start - mark.length, end + mark.length, 'select')
    } else {
      area.setRangeText(mark + span + mark, start, end, 'select')
      area.setSelectionRange(start + mark.length, start + mark.length + span.length)
    }
    props.onChange(area.value)
    area.focus()
  }
  function editKey(event: KeyboardEvent) {
    if (
      event.isComposing ||
      event.keyCode === 229 ||
      event.altKey ||
      event.shiftKey ||
      !(event.ctrlKey || event.metaKey)
    )
      return
    const key = event.key.toLowerCase()
    const tool = formats.find((format) => format.key === key)
    if (!tool && key !== 's') return
    event.preventDefault()
    if (tool) format(tool.mark)
    else props.onSave()
  }
  return (
    <div {...stylex.attrs(styles.editor)}>
      <div {...stylex.attrs(styles.row)}>
        <h3 {...stylex.attrs(typography.heading)}>{props.title}</h3>
        <div {...stylex.attrs(styles.toolbar)}>
          <div role="toolbar" aria-label="Format text" {...stylex.attrs(styles.toolbar)}>
            <For each={formats}>
              {(tool, index) => (
                <Button
                  tone="ghost"
                  xstyle={styles.format}
                  disabled={reading()}
                  aria-label={tool.label}
                  aria-keyshortcuts={'Control+' + tool.key + ' Meta+' + tool.key}
                  title={tool.label}
                  ref={(node) => {
                    tools.set(tool.mark, node)
                  }}
                  tabindex={cursor() === index() ? 0 : -1}
                  onFocus={() => setCursor(index())}
                  onKeyDown={(event) => {
                    const next = nextListIndex(event.key, index(), formats.length, {
                      orientation: 'horizontal',
                      rtl: event.currentTarget.matches(':dir(rtl)'),
                    })
                    if (next === undefined) return
                    event.preventDefault()
                    tools.get(formats[next].mark)?.focus()
                  }}
                  onClick={() => format(tool.mark)}
                >
                  {tool.icon()}
                </Button>
              )}
            </For>
          </div>
          <Button
            tone="secondary"
            xstyle={styles.switch}
            onClick={() => {
              if (reading()) queueMicrotask(() => area.focus())
              setReading((value) => !value)
            }}
          >
            {reading() ? 'Edit' : 'Preview'}
          </Button>
        </div>
      </div>
      <Textarea
        ref={(node) => {
          area = node
        }}
        aria-label="Note text"
        hidden={reading()}
        xstyle={styles.text}
        value={props.value}
        rows={7}
        onInput={(event) => props.onChange(event.currentTarget.value)}
        onKeyDown={editKey}
      />
      <Show when={reading()}>
        <div
          role="region"
          tabindex={0}
          aria-label="Note preview"
          {...stylex.attrs(typography.body, styles.text, styles.preview)}
        >
          {props.value ? preview(props.value) : 'This note is empty.'}
        </div>
      </Show>
      <div {...stylex.attrs(styles.row)}>
        <Text tone="muted" size="sm" role="status" xstyle={styles.status}>
          {props.dirty ? 'Unsaved changes' : props.saved ? 'Saved in preview' : 'Local copy'}
        </Text>
        <div {...stylex.attrs(styles.toolbar, styles.actions)}>
          <Show when={props.dirty}>
            <Button
              tone="ghost"
              onClick={() => {
                props.onRevert()
                setReading(false)
                queueMicrotask(() => area.focus())
              }}
            >
              Revert
            </Button>
          </Show>
          <Button onClick={props.onSave}>Save note</Button>
        </div>
      </div>
    </div>
  )
}
