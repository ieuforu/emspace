import { createSignal } from 'solid-js'
import {
  Button,
  Command,
  Dialog,
  Drawer,
  Field,
  Icon,
  IconButton,
  Input,
  Menu,
  Popover,
  Text,
  Tooltip,
  TooltipGroup,
} from 'emspace'
import { demo, example, flag, tones } from './spec'

const trigger = 'const [open, setOpen] = createSignal(false)'
const commands = [
  { value: 'List', label: 'Switch to list', hint: 'View' },
  { value: 'Grid', label: 'Switch to grid', hint: 'View' },
  { value: 'Board', label: 'Switch to board', hint: 'View' },
]
const modalKeys =
  'Tab stays within the open window. Escape dismisses it and returns focus to the trigger.'

export const overlays = {
  Command: demo(
    { title: ['Quick actions', 'Change view'], placeholder: ['Search…', 'Find a view…'] },
    (p) => {
      const [open, setOpen] = createSignal(false)
      const [view, setView] = createSignal('List')
      return (
        <div class="cat-center">
          <Button onClick={() => setOpen(true)}>
            <Icon name="search" size={16} />
            Open commands
          </Button>
          <Text size="sm" tone="muted" role="status">
            Current view · {view()}
          </Text>
          <Command
            title={p().title}
            placeholder={p().placeholder}
            options={commands}
            open={open()}
            onSelect={setView}
            onClose={() => setOpen(false)}
          />
        </div>
      )
    },
    (p) =>
      example(
        `<>
  <Button onClick={() => setOpen(true)}>
    <Icon name="search" size={16} />
    Open commands
  </Button>
  <Text role="status">Current view · {view()}</Text>
  <Command
    open={open()}
    title="${p.title}"
    placeholder="${p.placeholder}"
    options={commands}
    onSelect={setView}
    onClose={() => setOpen(false)}
  />
</>`,
        `${trigger}
const [view, setView] = createSignal("List")
const commands = [
${commands.map((c) => `  { value: "${c.value}", label: "${c.label}", hint: "${c.hint}" },`).join('\n')}
]`,
      ),
    'Use a unique value per command. The palette requests dismissal before calling onSelect with the selected value. Handle onClose to keep open in sync.',
    'Search by label or hint. Use Up and Down to navigate and Enter to run. Escape clears the search first, then closes the palette.',
  ),
  Dialog: demo(
    { item: ['draft', 'folder', 'project'] },
    (p) => {
      const [open, setOpen] = createSignal(false)
      const [archived, setArchived] = createSignal(false)
      const action = () => (archived() ? 'Restore' : 'Archive')
      return (
        <>
          <Button onClick={() => setOpen(true)}>
            {action()} {p().item}
          </Button>
          <Dialog
            open={open()}
            onClose={() => setOpen(false)}
            title={action() + ' this ' + p().item + '?'}
          >
            <div class="cat-stack">
              <Text tone="muted">
                {archived() ? 'It will return to your library.' : 'You can restore it at any time.'}
              </Text>
              <div class="cat-end">
                <Button tone="secondary" autofocus onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setArchived((v) => !v)
                    setOpen(false)
                  }}
                >
                  {action()}
                </Button>
              </div>
            </div>
          </Dialog>
        </>
      )
    },
    (p) =>
      example(
        `<>
  <Button onClick={() => setOpen(true)}>{action()} ${p.item}</Button>
  <Dialog
    open={open()}
    title={action() + " this ${p.item}?"}
    onClose={() => setOpen(false)}
  >
    <p>{archived() ? "It will return to your library." : "You can restore it at any time."}</p>
    <Button tone="secondary" autofocus onClick={() => setOpen(false)}>
      Cancel
    </Button>
    <Button onClick={confirm}>{action()}</Button>
  </Dialog>
</>`,
        `${trigger}
const [archived, setArchived] = createSignal(false)
const action = () => archived() ? "Restore" : "Archive"
function confirm() {
  setArchived(v => !v)
  setOpen(false)
}`,
      ),
    'Pass a concise title and set open to false in onClose. Put autofocus on the least disruptive action for a confirmation. Confirming here changes only the preview.',
    modalKeys,
  ),
  Drawer: demo(
    { title: ['Edit profile', 'Account details'] },
    (p) => {
      const [open, setOpen] = createSignal(false)
      const [name, setName] = createSignal('Mei Chen')
      const [draft, setDraft] = createSignal('')
      return (
        <div class="cat-center">
          <Button
            tone="secondary"
            onClick={() => {
              setDraft(name())
              setOpen(true)
            }}
          >
            {p().title}
          </Button>
          <Text size="sm" tone="muted" role="status">
            {name()}
          </Text>
          <Drawer open={open()} onClose={() => setOpen(false)} title={p().title}>
            <form
              class="cat-stack"
              onSubmit={(e) => {
                e.preventDefault()
                setName(draft().trim())
                setOpen(false)
              }}
            >
              <Field label="Display name" required>
                {(control) => (
                  <Input
                    {...control}
                    autofocus
                    maxlength={42}
                    value={draft()}
                    onInput={(e) => setDraft(e.currentTarget.value)}
                  />
                )}
              </Field>
              <div class="cat-end">
                <Button type="submit" disabled={!draft().trim()}>
                  Save
                </Button>
              </div>
            </form>
          </Drawer>
        </div>
      )
    },
    (p) =>
      example(
        `<>
  <Button tone="secondary" onClick={edit}>${p.title}</Button>
  <Text role="status">{name()}</Text>
  <Drawer open={open()} title="${p.title}" onClose={() => setOpen(false)}>
    <form onSubmit={save}>
      <Field label="Display name" required>
        {control => (
          <Input {...control} autofocus maxlength={42}
            value={draft()} onInput={e => setDraft(e.currentTarget.value)} />
        )}
      </Field>
      <Button type="submit" disabled={!draft().trim()}>Save</Button>
    </form>
  </Drawer>
</>`,
        `${trigger}
const [name, setName] = createSignal("Mei Chen")
const [draft, setDraft] = createSignal("")
function edit() {
  setDraft(name())
  setOpen(true)
}
function save(event: SubmitEvent) {
  event.preventDefault()
  setName(draft().trim())
  setOpen(false)
}`,
      ),
    'The drawer shares Dialog’s open, title and onClose props. Keep a separate draft for edits. Closing without saving leaves the displayed name intact.',
    modalKeys,
  ),
  Menu: demo(
    { label: ['Move to', 'Choose folder'], disableArchive: false },
    (p) => {
      const [folder, setFolder] = createSignal('Inbox')
      return (
        <div class="cat-center">
          <Menu
            label={p().label}
            items={[
              { label: 'Inbox', onSelect: () => setFolder('Inbox') },
              {
                label: 'Projects',
                items: [
                  { label: 'Website', onSelect: () => setFolder('Website') },
                  { label: 'Mobile', onSelect: () => setFolder('Mobile') },
                ],
              },
              {
                label: 'Archive',
                disabled: p().disableArchive,
                onSelect: () => setFolder('Archive'),
              },
            ]}
          />
          <Text size="sm" tone="muted" role="status">
            Folder · {folder()}
          </Text>
        </div>
      )
    },
    (p) =>
      example(
        `<>
  <Menu label="${p.label}" items={[
    { label: "Inbox", onSelect: () => setFolder("Inbox") },
    { label: "Projects", items: [
      { label: "Website", onSelect: () => setFolder("Website") },
      { label: "Mobile", onSelect: () => setFolder("Mobile") },
    ] },
    { label: "Archive",${p.disableArchive ? ' disabled: true,' : ''} onSelect: () => setFolder("Archive") },
  ]} />
  <Text role="status">Folder · {folder()}</Text>
</>`,
        'const [folder, setFolder] = createSignal("Inbox")',
      ),
    'An item takes a label and either an onSelect handler or nested items. Use a group property with items for a visible section heading. Keep related destinations close together.',
    'Up and Down move through options. Right opens a submenu, Left returns, Enter selects and Escape backs out.',
  ),
  Popover: demo(
    { tone: ['secondary', 'primary', 'ghost'], disabled: false },
    (p) => (
      <Popover label="Storage details" tone={p().tone} disabled={p().disabled}>
        {(close) => (
          <div class="cat-stack">
            <Text strong>Workspace storage</Text>
            <Text tone="muted">4.2 GB of 10 GB used.</Text>
            <div class="cat-end">
              <Button size="sm" onClick={close}>
                Done
              </Button>
            </div>
          </div>
        )}
      </Popover>
    ),
    (p) =>
      example(`<Popover label="Storage details" tone="${p.tone}"${flag('disabled', p.disabled)}>
  {close => (
    <div style={{ display: "grid", gap: "8px" }}>
      <Text strong>Workspace storage</Text>
      <Text tone="muted">4.2 GB of 10 GB used.</Text>
      <Button size="sm" onClick={close}>Done</Button>
    </div>
  )}
</Popover>`),
    'Use label for the trigger and the floating panel’s accessible name. Pass children as a function to receive close, which returns focus to the trigger.',
    'Enter or Space opens the panel. Tab to its controls or press Escape to dismiss.',
  ),
  Tooltip: demo(
    {
      text: ['Keep in favorites', 'Pin for quick access'],
      tone: tones,
      openDelay: { min: 0, max: 1000, start: 300 },
      disabled: false,
    },
    (p) => {
      const [saved, setSaved] = createSignal(false)
      const [done, setDone] = createSignal(false)
      return (
        <div data-ui-button-row="" style={{ '--ui-row-gap': '10px' }}>
          <TooltipGroup>
            <Tooltip
              text={saved() ? 'Remove from favorites' : p().text}
              openDelay={p().openDelay}
              disabled={p().disabled}
            >
              {(id) => (
                <IconButton
                  label="Favorite"
                  icon="star"
                  tone={saved() ? 'secondary' : p().tone}
                  aria-pressed={saved() ? 'true' : 'false'}
                  aria-describedby={id}
                  onClick={() => setSaved((v) => !v)}
                />
              )}
            </Tooltip>
            <Tooltip
              text={done() ? 'Reopen task' : 'Finish task'}
              openDelay={p().openDelay}
              disabled={p().disabled}
            >
              {(id) => (
                <IconButton
                  label="Complete"
                  icon={done() ? 'success' : 'check'}
                  tone={p().tone}
                  aria-pressed={done() ? 'true' : 'false'}
                  aria-describedby={id}
                  onClick={() => setDone((v) => !v)}
                />
              )}
            </Tooltip>
          </TooltipGroup>
        </div>
      )
    },
    (p) =>
      example(
        `<div data-ui-button-row="" style={{ "--ui-row-gap": "10px" }}>
  <TooltipGroup>
    <Tooltip text={saved() ? "Remove from favorites" : "${p.text}"} openDelay={${p.openDelay}}${flag('disabled', p.disabled)}>
      {id => (
        <IconButton
          label="Favorite" icon="star" tone={saved() ? "secondary" : "${p.tone}"}
          aria-pressed={saved() ? "true" : "false"}
          aria-describedby={id}
          onClick={() => setSaved(v => !v)}
        />
      )}
    </Tooltip>
    <Tooltip text={done() ? "Reopen task" : "Finish task"} openDelay={${p.openDelay}}${flag('disabled', p.disabled)}>
      {id => (
        <IconButton
          label="Complete" icon={done() ? "success" : "check"} tone="${p.tone}"
          aria-pressed={done() ? "true" : "false"}
          aria-describedby={id}
          onClick={() => setDone(v => !v)}
        />
      )}
    </Tooltip>
  </TooltipGroup>
</div>`,
        'const [saved, setSaved] = createSignal(false)\nconst [done, setDone] = createSignal(false)',
      ),
    'Pass the id to aria-describedby. Set openDelay in milliseconds for the first hover. TooltipGroup lets the next hint appear immediately. Set disabled to hide hints while keeping the buttons active. Keep essential instructions visible for touch users.',
    'Focus the trigger with Tab to reveal the hint. Escape hides it without moving focus.',
  ),
}
