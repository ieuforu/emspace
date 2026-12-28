import { Title } from '@solidjs/meta'
import * as stylex from '@stylexjs/stylex'
import { createMemo, createSignal, For, onSettled } from 'solid-js'
import {
  Avatar,
  Icon,
  Field,
  Button,
  Combobox,
  Command,
  createToaster,
  DatePicker,
  Dialog,
  Drawer,
  Input,
  Separator,
  Slider,
  Table,
  Text,
  Toast,
  type TableColumn,
} from '../ui'
import { themes } from '../recipes/themes'
import { color, space } from '../ui/tokens.stylex'
import { loadProjects, people, persistProjects, status, type Project } from '../examples/projects'

import '../recipes/Projects.css'

const styles = stylex.create({
  remove: { marginInlineEnd: 'auto', color: color.danger, paddingInline: space.xs },
  wide: { display: { default: 'none', '@media (min-width:44rem)': 'table-cell' } },
  muted: { color: color.muted },
  avatar: { width: '1.5rem', height: '1.5rem', fontSize: '0.625rem' },
})
const filters = ['All', 'In progress', 'Planned', 'Complete']
const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})
const due = (p: Project) => (p.due ? dateFormat.format(new Date(p.due)) : 'No date')
function Completion(props: { row: Project }) {
  const percent = () => props.row.progress
  return (
    <span class="projects-completion" data-status={status(props.row)}>
      <svg viewBox="0 0 20 20" aria-hidden="true" width="18" height="18">
        <circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-dasharray={percent() ? undefined : '2.8 2.2'}
          opacity={percent() ? 0.23 : 1}
        />
        {percent() === 100 ? (
          <>
            <circle cx="10" cy="10" r="9" fill="currentColor" />
            <path
              d="m6 10 2.6 2.6 5.6-5.6"
              stroke="var(--ui-bg, white)"
              fill="none"
              stroke-width="2"
              stroke-linejoin="round"
              stroke-linecap="round"
            />
          </>
        ) : (
          <circle
            cx="10"
            cy="10"
            r="8"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            transform="rotate(-90 10 10)"
            pathLength="100"
            stroke-dasharray={percent() + ' 100'}
          />
        )}
      </svg>
      {percent() > 0 && percent() < 100 ? percent() + '%' : status(props.row)}
    </span>
  )
}

const blank = (): Project => ({ id: '', name: '', owner: people[0].label, due: '', progress: 0 })
export default function Projects() {
  const [rows, setRows] = createSignal(loadProjects())
  const [filter, setFilter] = createSignal('All')
  const [query, setQuery] = createSignal('')
  const [draft, setDraft] = createSignal(blank())
  const [editing, setEditing] = createSignal(false)
  const [confirm, setConfirm] = createSignal(false)
  const [commands, setCommands] = createSignal(false)
  const [stored, setStored] = createSignal(true)
  let search!: HTMLInputElement
  let workspace!: HTMLElement
  const toaster = createToaster()
  const results = createMemo(() =>
    rows().filter(
      (p) =>
        (filter() === 'All' || status(p) === filter()) &&
        (p.name + ' ' + p.owner).toLowerCase().includes(query().trim().toLowerCase()),
    ),
  )
  const options = createMemo(() => [
    { label: 'New project', value: 'new' },
    ...rows().map((p) => ({ label: p.name, value: p.id, hint: 'Edit' })),
  ])
  onSettled(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !e.isComposing &&
        !e.altKey &&
        !e.shiftKey &&
        !e.defaultPrevented &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        setCommands(true)
      }
    }
    document.addEventListener('keydown', shortcut, true)
    return () => document.removeEventListener('keydown', shortcut, true)
  })
  function edit(row = blank()) {
    setDraft(row)
    setEditing(true)
  }
  function update(patch: Partial<Project>) {
    setDraft((prev) => ({ ...prev, ...patch }))
  }
  function clearFilters() {
    setFilter('All')
    setQuery('')
    search.focus()
  }

  // The changed record replaces its old button. Wait for native dialog close,
  // including the confirmation dialog, before restoring focus in sorted order.
  function commit(next: Project[], message: string, saved?: Project) {
    const buttons = () => [...workspace.querySelectorAll<HTMLButtonElement>('[data-project]')]
    const index = buttons().findIndex((item) => item.dataset.project === draft().id)
    const dialogs = workspace.querySelectorAll('dialog[open]')
    const restore = () => {
      if (!workspace.isConnected || workspace.querySelector('dialog[open]')) return
      const visible = buttons()
      const target = saved
        ? visible.find((item) => item.dataset.project === saved.id)
        : visible[Math.min(index, visible.length - 1)]
      const destination = target ?? search
      destination.focus()
      if (!target && saved) toaster.show(message + ' · Hidden by filters')
    }
    dialogs.forEach((dialog) => dialog.addEventListener('close', restore, { once: true }))
    setRows(next)
    setStored(persistProjects(next))
    setEditing(false)
    setConfirm(false)
    toaster.show(message)
  }
  function save() {
    const value = draft()
    if (!value.name.trim()) return
    const row = { ...value, id: value.id || crypto.randomUUID(), name: value.name.trim() }
    const next = value.id ? rows().map((p) => (p.id === row.id ? row : p)) : [row, ...rows()]
    commit(next, value.id ? 'Project updated' : 'Project created', row)
  }
  const columns: TableColumn<Project>[] = [
    {
      label: 'Project',
      compare: (a, b) => a.name.localeCompare(b.name),
      cell: (p) => (
        <div>
          <button class="projects-name" type="button" data-project={p.id} onClick={() => edit(p)}>
            {p.name}
          </button>
          <span class="projects-meta">
            {p.owner} · {due(p)}
          </span>
        </div>
      ),
    },
    {
      label: 'Owner',
      compare: (a, b) => a.owner.localeCompare(b.owner),
      xstyle: styles.wide,
      cell: (p) => (
        <span
          class="projects-owner"
          data-index={people.findIndex((person) => person.label === p.owner)}
        >
          <Avatar name={p.owner} small decorative xstyle={styles.avatar} />
          {p.owner}
        </span>
      ),
    },
    {
      label: 'Due date',
      xstyle: [styles.wide, styles.muted],
      compare: (a, b) => (a.due || 'z').localeCompare(b.due || 'z'),
      cell: (p) => <time datetime={p.due || undefined}>{due(p)}</time>,
    },
    {
      label: 'Progress',
      compare: (a, b) => a.progress - b.progress,
      cell: (p) => <Completion row={p} />,
    },
  ]
  return (
    <main ref={workspace} class="projects-workspace" {...themes.projects}>
      <Title>Projects · Solid UI</Title>
      <div class="projects-row projects-header">
        <h1>Projects</h1>
        <Button
          aria-label="Commands"
          aria-keyshortcuts="Meta+k Control+k"
          tone="secondary"
          onClick={() => setCommands(true)}
        >
          <Icon name="terminal" size={16} />
          <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd>
        </Button>
        <Button onClick={() => edit()}>
          <Icon name="plus" size={16} />
          New project
        </Button>
      </div>
      <div class="projects-row projects-controls">
        <div role="group" aria-label="Project status" class="projects-filters">
          <For each={filters}>
            {(item) => (
              <Button
                size="sm"
                tone={filter() === item ? 'secondary' : 'ghost'}
                aria-pressed={filter() === item ? 'true' : 'false'}
                onClick={() => setFilter(item)}
              >
                {item}
                <span aria-hidden="true">
                  {item === 'All'
                    ? rows().length
                    : rows().filter((row) => status(row) === item).length}
                </span>
              </Button>
            )}
          </For>
        </div>
        <div class="projects-search">
          <Input
            ref={search}
            aria-label="Search projects"
            type="search"
            placeholder="Search by project or owner"
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
          />
          <Icon name="search" size={16} />
        </div>
      </div>
      <div class="projects-list">
        <Table
          label="Projects"
          columns={columns}
          rows={results()}
          empty={
            <div class="projects-empty">
              No projects found
              {query() || filter() !== 'All' ? (
                <Button size="sm" tone="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button size="sm" tone="secondary" onClick={() => edit()}>
                  Create your first project
                </Button>
              )}
            </div>
          }
        />
      </div>
      <div class="projects-row projects-footer">
        <Text size="sm" tone="muted" role="status">
          {results().length} of {rows().length} projects
        </Text>
        <Text size="sm" tone={stored() ? 'muted' : 'danger'}>
          {stored() ? 'Local workspace' : 'Storage unavailable · changes last until reload'}
        </Text>
      </div>
      <Command
        open={commands()}
        title="Commands"
        options={options()}
        onSelect={(id) => edit(rows().find((p) => p.id === id))}
        onClose={() => setCommands(false)}
      />
      <Drawer
        title={draft().id ? 'Edit project' : 'New project'}
        open={editing()}
        onClose={() => setEditing(false)}
      >
        <form
          class="projects-form"
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <Field label="Project name" required>
            {(attrs) => (
              <Input
                {...attrs}
                autofocus
                maxlength={80}
                placeholder="Untitled project"
                value={draft().name}
                onInput={(e) => update({ name: e.currentTarget.value })}
              />
            )}
          </Field>
          <Field label="Owner">
            {(attrs) => (
              <Combobox
                {...attrs}
                label="Owner"
                options={people}
                value={draft().owner}
                onValueChange={(owner) => update({ owner })}
              />
            )}
          </Field>
          <Field label="Due date">
            {(attrs) => (
              <DatePicker
                {...attrs}
                label="Due date"
                value={draft().due}
                onValueChange={(due) => update({ due })}
              />
            )}
          </Field>
          <Field label="Progress" detail={draft().progress + '%'}>
            {(attrs) => (
              <Slider
                {...attrs}
                value={draft().progress}
                onInput={(e) => update({ progress: e.currentTarget.valueAsNumber })}
              />
            )}
          </Field>
          <Separator decorative />
          <div class="projects-row projects-actions">
            {draft().id ? (
              <Button tone="ghost" xstyle={styles.remove} onClick={() => setConfirm(true)}>
                Delete
              </Button>
            ) : null}
            <Button tone="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button disabled={!draft().name.trim()} type="submit">
              {draft().id ? 'Save' : 'Create'}
            </Button>
          </div>
        </form>
      </Drawer>
      <Dialog open={confirm()} title="Delete project?" onClose={() => setConfirm(false)}>
        <Text>
          This will remove “{rows().find((p) => p.id === draft().id)?.name}” from this browser.
        </Text>
        <div class="projects-row projects-actions projects-confirm">
          <Button tone="secondary" autofocus onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Button
            onClick={() =>
              commit(
                rows().filter((p) => p.id !== draft().id),
                'Project deleted',
              )
            }
          >
            Delete project
          </Button>
        </div>
      </Dialog>
      <Toast toaster={toaster} />
    </main>
  )
}
