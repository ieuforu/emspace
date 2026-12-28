import * as stylex from '@stylexjs/stylex'
import { createSignal, For, Show } from 'solid-js'
import { NoteWorkspace } from '../patterns/NoteWorkspace'
import workspace from '../patterns/NoteWorkspace.tsx?raw'
import editor from '../patterns/NoteEditor.tsx?raw'
import queries from '../patterns/QueryTools.tsx?raw'
import { createClipboard } from '../studio/theme'
import {
  Alert,
  Button,
  Card,
  Dialog,
  Field,
  Icon,
  Input,
  Select,
  Switch,
  Text,
  Textarea,
} from 'emspace'
import { choice, control, typography } from '#ui/base'
import { color, radius, space } from '#ui/tokens.stylex'

const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0,1fr)',
      '@media (min-width:48rem)': 'repeat(2,minmax(0,1fr))',
    },
    gap: space.xl,
    alignItems: 'start',
    marginTop: space.xl,
  },
  panel: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0,1fr)',
    gap: space.lg,
    padding: { default: 'min(1rem, 5vw)', '@media (min-width:32rem)': space.xl },
    overflowWrap: 'anywhere',
  },
  stack: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: space.xl },
  row: {
    display: 'flex',
    gap: space.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  end: { justifyContent: 'end', marginTop: space.xl },
  danger: {
    backgroundColor: { default: color.danger, ':enabled:hover': color.danger },
    color: color.raised,
  },
  destructive: { color: color.danger },
  source: { marginTop: space.sm },
  summary: { color: color.muted, paddingBlock: space.sm, cursor: 'pointer', width: 'fit-content' },
  filename: { width: 'auto', maxWidth: '100%' },
  code: {
    overflow: 'auto',
    maxHeight: 'min(24rem, 55dvh)',
    whiteSpace: 'break-spaces',
    overflowWrap: 'anywhere',
    borderRadius: radius.sm,
    backgroundColor: color.surface,
    padding: space.lg,
    marginBlock: space.sm,
  },
})
function SignIn() {
  const [error, setError] = createSignal('')
  const [done, setDone] = createSignal(false)
  return (
    <Card tone="raised" xstyle={styles.panel}>
      <h2 {...stylex.attrs(typography.section)}>Email sign-in</h2>
      <form
        {...stylex.attrs(styles.stack)}
        onSubmit={(event) => {
          event.preventDefault()
          setDone(true)
        }}
      >
        <Field
          label="Email address"
          required
          error={error()}
          description="Preview only. No email will be sent."
        >
          {(attrs) => (
            <Input
              {...attrs}
              type="email"
              autocomplete="email"
              placeholder="you@example.com"
              onInvalid={(e) => {
                e.preventDefault()
                setError(
                  e.currentTarget.validity.valueMissing
                    ? 'Enter your email address.'
                    : 'Enter a valid email address.',
                )
                e.currentTarget.focus()
              }}
              onInput={() => {
                setError('')
                setDone(false)
              }}
            />
          )}
        </Field>
        {done() ? (
          <Alert tone="success" role="status">
            Email format accepted. No message was sent.
          </Alert>
        ) : null}
        <Button type="submit">
          <Icon name="mail" />
          Continue with email
        </Button>
      </form>
    </Card>
  )
}
function Settings() {
  const [enabled, setEnabled] = createSignal(true)
  const [text, setText] = createSignal('')
  const [saved, setSaved] = createSignal(false)
  return (
    <Card tone="raised">
      <form
        {...stylex.attrs(styles.panel)}
        onInput={() => setSaved(false)}
        onSubmit={(e) => {
          e.preventDefault()
          setSaved(true)
        }}
      >
        <h2 {...stylex.attrs(typography.section)}>Notification settings</h2>
        <label {...stylex.attrs(choice.label, styles.row)}>
          Email digest
          <Switch checked={enabled()} onChange={(e) => setEnabled(e.currentTarget.checked)} />
        </label>
        <Field
          label="Delivery"
          disabled={!enabled()}
          description={
            enabled() ? 'Sent at 9 AM local time.' : 'Turn on email digest to choose a schedule.'
          }
        >
          {(attrs) => (
            <Select {...attrs}>
              <option>Daily</option>
              <option>Weekly</option>
              <option>Monthly</option>
            </Select>
          )}
        </Field>
        <Field label="Digest note" disabled={!enabled()} detail={text().length + ' / 120'}>
          {(attrs) => (
            <Textarea
              {...attrs}
              rows={3}
              maxlength={120}
              placeholder="Add a short introduction"
              value={text()}
              onInput={(e) => setText(e.currentTarget.value)}
            />
          )}
        </Field>
        <div {...stylex.attrs(styles.row)}>
          <Text role="status" size="sm" tone="muted">
            {saved() ? 'Saved for this preview' : 'Local preview'}
          </Text>
          <Button disabled={saved()} type="submit">
            Save settings
          </Button>
        </div>
      </form>
    </Card>
  )
}
function Removal() {
  const [open, setOpen] = createSignal(false)
  const [removed, setRemoved] = createSignal(false)
  return (
    <Card tone="raised" xstyle={styles.panel}>
      <h2 {...stylex.attrs(typography.section)}>Delete confirmation</h2>
      <Text tone="muted" role="status">
        {removed()
          ? 'The sample project was deleted.'
          : 'This action only affects the sample project.'}
      </Text>
      <div>
        <Button
          tone="secondary"
          xstyle={!removed() && styles.destructive}
          onClick={() => (removed() ? setRemoved(false) : setOpen(true))}
        >
          {removed() ? (
            'Restore project'
          ) : (
            <>
              <Icon name="trash" size={16} />
              Delete project
            </>
          )}
        </Button>
      </div>
      <Dialog title="Delete sample project?" open={open()} onClose={() => setOpen(false)}>
        <Text>You can restore this project in the preview.</Text>
        <div {...stylex.attrs(styles.row, styles.end)}>
          <Button tone="secondary" autofocus onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            xstyle={styles.danger}
            onClick={() => {
              setOpen(false)
              setRemoved(true)
            }}
          >
            Delete
          </Button>
        </div>
      </Dialog>
    </Card>
  )
}
const files = [
  { name: 'NoteWorkspace.tsx', source: workspace },
  { name: 'QueryTools.tsx', source: queries },
  { name: 'NoteEditor.tsx', source: editor },
]

function NoteSource() {
  const [open, setOpen] = createSignal(false)
  const [selected, setSelected] = createSignal(0)
  const { Feedback, copy } = createClipboard()
  return (
    <details
      {...stylex.attrs(styles.source)}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary {...stylex.attrs(typography.secondary, control.focus, styles.summary)}>
        View note source
      </summary>
      <Show when={open()}>
        <p {...stylex.attrs(typography.secondary)}>
          Copy all three files into the same folder. This example uses StyleX for its layout and
          requires the StyleX compiler.
        </p>
        <div {...stylex.attrs(styles.row)}>
          <Select
            aria-label="Source file"
            xstyle={styles.filename}
            value={String(selected())}
            onChange={(event) => setSelected(event.currentTarget.selectedIndex)}
          >
            <For each={files}>{(file, index) => <option value={index()}>{file.name}</option>}</For>
          </Select>
          <Button tone="secondary" onClick={() => copy(files[selected()].source)}>
            <Icon name="copy" size={16} />
            Copy code
          </Button>
        </div>
        <pre
          aria-label="Note source"
          tabindex={0}
          {...stylex.attrs(typography.code, control.focus, styles.code)}
        >
          <code>{files[selected()].source}</code>
        </pre>
        <Feedback />
      </Show>
    </details>
  )
}

export function Patterns() {
  return (
    <>
      <NoteWorkspace />
      <NoteSource />
      <div {...stylex.attrs(styles.grid)}>
        <div {...stylex.attrs(styles.stack)}>
          <SignIn />
          <Removal />
        </div>
        <Settings />
      </div>
    </>
  )
}
