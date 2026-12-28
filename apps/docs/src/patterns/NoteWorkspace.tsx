import 'emspace/styles.css'
import * as stylex from '@stylexjs/stylex'
import { createMemo, createSignal, createStore, For, Show } from 'solid-js'
import {
  Button,
  Card,
  Command,
  Dialog,
  Field,
  Icon,
  Input,
  Select,
  nextListIndex,
  Text,
} from 'emspace'
import { NoteEditor } from './NoteEditor'
import { FilterMenu, QueryInput } from './QueryTools'

const styles = stylex.create({
  section: {
    fontFamily: 'var(--ui-font)',
    fontSize: '1.0625rem',
    fontWeight: '550',
    lineHeight: 1.41176,
    letterSpacing: 'var(--ui-script-tracking, -0.015em)',
    margin: 0,
  },
  code: {
    letterSpacing: 'normal',
    fontSize: '0.8125rem',
    fontFamily: 'var(--ui-font-mono)',
    lineHeight: 1.5,
    fontVariantNumeric: 'tabular-nums',
  },
  caption: {
    fontFamily: 'var(--ui-font)',
    fontSize: '0.75rem',
    fontWeight: 450,
    lineHeight: 1.33333,
    letterSpacing: 'var(--ui-script-tracking, 0em)',
    color: 'var(--ui-muted)',
  },
  frame: { containerType: 'inline-size', overflowWrap: 'anywhere' },
  header: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0,1fr) auto',
    alignItems: 'center',
    gap: '0.75rem',
    padding: 'min(1rem, 5cqi)',
    borderBottomStyle: 'solid',
    borderBottomWidth: 1,
    borderBottomColor: 'var(--ui-line)',
    '@container (min-width: 45rem)': {
      gridTemplateColumns: 'minmax(0,1fr) minmax(16rem, 42%) auto',
      paddingInline: '1.5rem',
    },
  },
  tools: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr) auto',
      '@container (max-width: 16rem)': 'minmax(0, 1fr)',
    },
    gap: '0.5rem',
    gridColumn: '1 / -1',
    gridRow: '2',
    '@container (min-width: 45rem)': { gridColumn: '2', gridRow: '1' },
  },
  actions: {
    gridColumn: '-2 / -1',
    gridRow: '1',
    justifySelf: 'end',
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    flexWrap: 'wrap',
    '@container (max-width: 16rem)': { gridColumn: '1/-1', gridRow: '3', justifySelf: 'start' },
  },
  trigger: { paddingInline: '0.5rem' },
  form: { display: 'grid', gap: '1rem', gridTemplateColumns: 'minmax(0,1fr)' },
  end: { display: 'flex', justifyContent: 'end', gap: '0.5rem', flexWrap: 'wrap' },
  newLabel: { display: { default: 'none', '@container (min-width: 26rem)': 'inline' } },

  commandLabel: { display: { default: 'inline', '@container (max-width: 20rem)': 'none' } },
  keys: {
    display: 'none',
    color: 'var(--ui-muted)',
    '@media (pointer: fine)': {
      '@container (min-width: 45rem)': { display: 'inline' },
    },
  },
  body: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    '@container (min-width: 45rem)': { gridTemplateColumns: 'minmax(13rem, 28%) minmax(0,1fr)' },
  },
  results: {
    display: 'grid',
    alignContent: 'start',
    maxHeight: '24rem',
    overflowY: 'auto',
    padding: 'min(0.75rem, 4cqi)',
    gap: '0.25rem',
    gridTemplateColumns: 'repeat(2, minmax(0,1fr))',
    '@container (max-width: 16rem)': { gridTemplateColumns: 'minmax(0, 1fr)' },
    borderBottomStyle: 'solid',
    borderBottomWidth: 1,
    borderBottomColor: 'var(--ui-line)',
    '@container (min-width: 45rem)': {
      gridTemplateColumns: 'minmax(0,1fr)',
      padding: '1rem',
      borderBottomWidth: 0,
      borderInlineEndStyle: 'solid',
      borderInlineEndWidth: 1,
      borderInlineEndColor: 'var(--ui-line)',
    },
  },
  item: {
    display: 'grid',
    textAlign: 'start',
    justifyContent: 'stretch',
    minHeight: 'var(--ui-row-height)',
    gap: '0.25rem',
    paddingInline: '0.5rem',
    '@container (min-width: 45rem)': {
      minHeight: 'calc(var(--ui-row-height) + 1rem)',
      alignContent: 'center',
      paddingInline: '0.75rem',
    },
  },
  title: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.25rem' },
  topic: { display: { default: 'none', '@container (min-width: 45rem)': 'block' } },
  current: {
    color: 'var(--ui-accent)',
    backgroundColor: { default: 'var(--ui-tint)', ':enabled:hover': 'var(--ui-tint)' },
    '@media (forced-colors: active)': { borderColor: 'Highlight' },
  },
  empty: {
    minHeight: '20rem',
    display: 'grid',
    justifyItems: 'center',
    alignContent: 'center',
    gap: '0.75rem',
  },
})

const initial = [
  {
    id: 'rhythm',
    title: 'Reading rhythm',
    topic: 'Design',
    text: 'Open a chapter on a phone and read it aloud.\n\nWhere does your eye lose the next line? Try a little more space between lines before changing the type size.',
  },
  {
    id: 'interviews',
    title: 'Field notes',
    topic: 'Research',
    text: 'Readers kept one thumb on the page while checking a footnote.\n\nTry opening the reference in place. Watch where they tap to get back to the paragraph.',
  },
  {
    id: 'focus',
    title: 'Focus order',
    topic: 'Design',
    text: 'Open the filter with the keyboard. Choose a topic and press Enter.\n\nThe next Tab should land on Commands. Escape should return to the filter.',
  },
  {
    id: 'voice',
    title: 'Voice guide',
    topic: 'Writing',
    text: 'Use the name of the thing that changes. “Save note” makes sense when there is also a form for notification settings on the page.',
  },
]
const all = 'All topics'
const topics = [all, ...new Set(initial.map((note) => note.topic))]

export function NoteWorkspace() {
  const [notes, setNotes] = createSignal(initial)
  const [adding, setAdding] = createSignal(false)
  const [title, setTitle] = createSignal('')
  const [category, setCategory] = createSignal(topics[1])
  const duplicate = () =>
    notes().some((n) => n.title.toLowerCase() === title().trim().toLowerCase())
  function startNote() {
    setTitle('')
    setCategory(topic() === all ? topics[1] : topic())
    setAdding(true)
  }
  function addNote(event: SubmitEvent) {
    event.preventDefault()
    if (!title().trim() || duplicate()) return
    const id = 'note-' + notes().length
    const entry = { id, title: title().trim(), topic: category(), text: '' }
    update((draft) => {
      draft[id] = { body: '', saved: '', submitted: false }
    })
    setNotes((previous) => [entry, ...previous])
    clear()
    setSelected(id)
    setAdding(false)
    // Let the modal finish returning focus before moving into the new editor.
    const form = event.currentTarget as HTMLFormElement
    form.closest('dialog')?.addEventListener(
      'close',
      () => {
        frame.querySelector('textarea')?.focus()
      },
      { once: true },
    )
  }

  let frame!: HTMLDivElement
  const [query, setQuery] = createSignal('')
  const [topic, setTopic] = createSignal(all)
  const [selected, setSelected] = createSignal(initial[0].id)
  const [commands, setCommands] = createSignal(false)
  const [drafts, update] = createStore(
    Object.fromEntries(
      initial.map((note) => [note.id, { body: note.text, saved: note.text, submitted: false }]),
    ),
  )
  const dirty = (id: string) => drafts[id].body !== drafts[id].saved

  // A draft is keyed by note, independent of its current position in the results.
  // Search stable fields so editing cannot remove the note from its own results.
  const results = createMemo(() => {
    const term = query().trim().toLowerCase()
    return notes().filter(
      (note) =>
        (topic() === all || note.topic === topic()) &&
        (note.title + ' ' + note.topic).toLowerCase().includes(term),
    )
  })
  const current = createMemo(() => results().find((note) => note.id === selected()) ?? results()[0])
  const rows = new Map<string, HTMLButtonElement>()
  let search!: HTMLInputElement
  function clear() {
    setQuery('')
    setTopic(all)
  }
  function jump(id: string) {
    setSelected(id)
    rows.get(id)?.focus()
  }
  function save(id: string) {
    update((draft) => {
      draft[id].saved = draft[id].body
      draft[id].submitted = true
    })
  }
  const options = createMemo(() => [
    ...notes().map((note) => ({ value: note.id, label: note.title, hint: note.topic })),
    ...(query() || topic() !== all ? [{ value: 'clear', label: 'Clear filters' }] : []),
    ...(current() && dirty(current().id) ? [{ value: 'save', label: 'Save note' }] : []),
  ])
  return (
    <Card
      ref={frame}
      tone="raised"
      role="region"
      aria-label="Studio notes"
      xstyle={styles.frame}
      onKeyDown={(event) => {
        if (event.isComposing || event.defaultPrevented || event.altKey || commands() || adding())
          return
        if ((event.ctrlKey || event.metaKey) && event.key === '/') {
          event.preventDefault()
          setCommands(true)
        }
      }}
    >
      <div {...stylex.attrs(styles.header)}>
        <h2 {...stylex.attrs(styles.section)}>Studio notes</h2>
        <div {...stylex.attrs(styles.tools)}>
          <QueryInput
            ref={(node) => {
              search = node
            }}
            label="Search notes"
            placeholder="Search"
            value={query()}
            onChange={setQuery}
            onAccept={() => {
              if (current()) jump(current().id)
            }}
          />
          <FilterMenu label="Filter notes" options={topics} value={topic()} onChange={setTopic} />
        </div>
        <div {...stylex.attrs(styles.actions)}>
          <Button
            tone="ghost"
            aria-label="Note commands"
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+/ Meta+/"
            xstyle={styles.trigger}
            onClick={() => setCommands(true)}
          >
            <Icon name="terminal" size={17} />
            <span {...stylex.attrs(styles.commandLabel)}>Commands</span>
            <kbd {...stylex.attrs(styles.code, styles.keys)}>⌘ /</kbd>
          </Button>
          <Button aria-label="New note" onClick={startNote} xstyle={styles.trigger}>
            <Icon name="plus" size={16} />
            <span {...stylex.attrs(styles.newLabel)}>New note</span>
          </Button>
        </div>
      </div>
      <Dialog open={adding()} title="New note" onClose={() => setAdding(false)}>
        <form {...stylex.attrs(styles.form)} onSubmit={addNote}>
          <Field
            label="Note title"
            required
            error={duplicate() ? 'Choose a different title.' : undefined}
          >
            {(attrs) => (
              <Input
                {...attrs}
                autofocus
                maxlength={80}
                value={title()}
                onInput={(e) => setTitle(e.currentTarget.value)}
              />
            )}
          </Field>
          <Field label="Topic">
            {(attrs) => (
              <Select
                {...attrs}
                value={category()}
                onChange={(e) => setCategory(e.currentTarget.value)}
              >
                <For each={topics.slice(1)}>{(topic) => <option>{topic}</option>}</For>
              </Select>
            )}
          </Field>
          <div {...stylex.attrs(styles.end)}>
            <Button tone="secondary" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!title().trim() || duplicate()}>
              Create note
            </Button>
          </div>
        </form>
      </Dialog>
      <Show
        when={current()}
        fallback={
          <div {...stylex.attrs(styles.empty)}>
            <Text role="status" strong>
              No notes found
            </Text>
            <Button
              tone="secondary"
              onClick={() => {
                clear()
                search.focus()
              }}
            >
              Clear filters
            </Button>
          </div>
        }
      >
        <div {...stylex.attrs(styles.body)}>
          <div role="group" aria-label="Matching notes" {...stylex.attrs(styles.results)}>
            <For each={results()}>
              {(note, index) => (
                <Button
                  tone="ghost"
                  aria-current={note === current() ? 'true' : undefined}
                  tabindex={note === current() ? 0 : -1}
                  ref={(node) => {
                    rows.set(note.id, node)
                  }}
                  xstyle={[styles.item, note === current() && styles.current]}
                  onClick={() => setSelected(note.id)}
                  onKeyDown={(event) => {
                    const next = nextListIndex(event.key, index(), results().length, {
                      orientation: ['ArrowRight', 'ArrowLeft'].includes(event.key)
                        ? 'horizontal'
                        : 'vertical',
                      rtl: event.currentTarget.matches(':dir(rtl)'),
                    })
                    if (next === undefined) return
                    event.preventDefault()
                    jump(results()[next].id)
                  }}
                >
                  <span {...stylex.attrs(styles.title)}>
                    {note.title}
                    {dirty(note.id) ? (
                      <span role="img" aria-label="Unsaved changes">
                        •
                      </span>
                    ) : null}
                  </span>
                  <span {...stylex.attrs(styles.caption, styles.topic)}>{note.topic}</span>
                </Button>
              )}
            </For>
          </div>
          <Show when={current()} keyed>
            {(note) => (
              <NoteEditor
                title={note.title}
                value={drafts[note.id].body}
                dirty={dirty(note.id)}
                saved={drafts[note.id].submitted}
                onChange={(body) =>
                  update((draft) => {
                    draft[note.id].body = body
                  })
                }
                onSave={() => save(note.id)}
                onRevert={() =>
                  update((draft) => {
                    draft[note.id].body = draft[note.id].saved
                  })
                }
              />
            )}
          </Show>
        </div>
      </Show>
      <Command
        title="Note commands"
        placeholder="Find a note or action…"
        open={commands()}
        onClose={() => setCommands(false)}
        options={options()}
        onSelect={(value) => {
          if (value === 'save') save(current().id)
          else {
            clear()
            if (value !== 'clear') setSelected(value)
          }
        }}
      />
    </Card>
  )
}
