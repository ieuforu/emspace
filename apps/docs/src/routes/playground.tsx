import { Page } from '../studio/Page'
import { Feedback, DataExamples } from '../examples/Showcase'
import * as stylex from '@stylexjs/stylex'
import { For, createSignal } from 'solid-js'
import {
  Accordion,
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  Input,
  Icon,
  Field,
  Menu,
  Radio,
  Select,
  Switch,
  Tabs,
  Text,
  Textarea,
  Tooltip,
  type ButtonProps,
} from 'emspace'
import { choice, feedback, typography } from '#ui/base'
import { color, font, height, motion, radius, shadow, space } from '#ui/tokens.stylex'

const styles = stylex.create({
  between: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.sm,
    flexWrap: 'wrap',
  },

  tabs: { marginTop: space.lg },
  options: { display: 'flex', flexWrap: 'wrap', columnGap: space.xl, rowGap: space.xs },
  grid: {
    marginTop: space.xl,
    display: 'grid',
    alignItems: 'start',
    gap: space.xl,
    gridTemplateColumns: { default: 'minmax(0, 1fr)', '@media (min-width: 48rem)': '1.25fr 1fr' },
  },
  panel: { paddingInline: 'min(1.5rem, 5vw)', containerType: 'inline-size' },
  section: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0,1fr)',
    gap: space.lg,
    paddingBlock: space.xl,
  },
  divider: { borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: color.line },

  row: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: space.sm },
  sizes: {
    position: 'relative',
    display: 'inline-grid',
    gridTemplateColumns: 'repeat(3, min(2.5rem, 28cqi))',
    padding: space.xs,
    borderRadius: radius.md,
    backgroundColor: color.surface,
  },
  thumb: {
    position: 'absolute',
    top: space.xs,
    left: space.xs,
    width: 'min(2.5rem, 28cqi)',
    bottom: space.xs,
    backgroundColor: color.raised,
    borderRadius: radius.sm,
    boxShadow: shadow.rest,
    transitionProperty: 'transform, background-color',
    transitionDuration: motion.move,
    transitionTimingFunction: motion.ease,
    pointerEvents: 'none',
  },
  middle: { transform: 'translateX(100%)' },
  end: { transform: 'translateX(200%)' },
  choice: {
    position: 'relative',
    borderRadius: radius.sm,
    paddingInline: 0,
    color: color.muted,
    backgroundColor: 'transparent',
    fontSize: font.xs,
    minHeight: { default: height.sm, '@media (pointer: coarse)': height.md },
  },
  selected: { color: color.accent },
  examples: {
    minHeight: height.lg,
    display: { default: 'grid', '@container (min-width: 28rem)': 'flex' },
    gridTemplateColumns: {
      default: 'repeat(2, minmax(0, 1fr))',
      '@container (max-width: 13rem)': 'minmax(0,1fr)',
    },
    gridAutoRows: height.lg,
    gap: space.sm,
    alignItems: 'center',
  },
  snippet: {
    display: 'block',
    fontSize: font.sm,
    fontFamily: 'ui-monospace, monospace',
    lineHeight: 1.6,
    overflowWrap: 'anywhere',
  },
  stack: { display: 'grid', gap: space.sm },
  dialogForm: { display: 'grid', gap: space.xl },
  dialogActions: { justifyContent: 'flex-end' },
  form: { display: 'grid', gap: space.xl, padding: space.xl },
  preview: { display: 'grid', gap: space.xs, overflowWrap: 'anywhere' },
  graphic: {
    height: '8.5rem',
    borderTopLeftRadius: 'inherit',
    borderTopRightRadius: 'inherit',
    display: 'grid',
    placeItems: 'center',
    color: color.accent,
    backgroundColor: color.tint,
    backgroundImage: 'radial-gradient(var(--ui-stroke) 1px, transparent 1px)',
    backgroundSize: '14px 14px',
  },
})

function Samples() {
  const [size, setSize] = createSignal<NonNullable<ButtonProps['size']>>('md')
  const [tone, setTone] = createSignal<NonNullable<ButtonProps['tone']>>('primary')
  return (
    <Card tone="raised" xstyle={styles.panel}>
      <section {...stylex.attrs(styles.section)}>
        <div {...stylex.attrs(styles.between)}>
          <h2 {...stylex.attrs(typography.section)}>Button</h2>
          <div
            role="group"
            aria-label="Button size"
            {...stylex.attrs(styles.sizes, feedback.paint)}
          >
            <span
              aria-hidden="true"
              {...stylex.attrs(
                styles.thumb,
                size() === 'md' && styles.middle,
                size() === 'lg' && styles.end,
              )}
            />
            <For each={['sm', 'md', 'lg'] as const}>
              {(value) => (
                <Button
                  size="sm"
                  tone="ghost"
                  xstyle={[styles.choice, size() === value && styles.selected]}
                  aria-pressed={size() === value ? 'true' : 'false'}
                  onClick={() => setSize(value)}
                >
                  {value.toUpperCase()}
                </Button>
              )}
            </For>
          </div>
        </div>
        <div {...stylex.attrs(styles.examples)}>
          <Button size={size()} onClick={() => setTone('primary')}>
            Primary
          </Button>
          <Button size={size()} tone="secondary" onClick={() => setTone('secondary')}>
            Secondary
          </Button>
          <Button size={size()} tone="ghost" onClick={() => setTone('ghost')}>
            Ghost
          </Button>
          <Button size={size()} disabled>
            Disabled
          </Button>
        </div>
        <Card pad aria-live="polite">
          <code
            {...stylex.attrs(styles.snippet)}
          >{`<Button tone="${tone()}" size="${size()}">Save</Button>`}</code>
        </Card>
      </section>
      <section {...stylex.attrs(styles.section, styles.divider, feedback.paint)}>
        <h2 {...stylex.attrs(typography.section)}>Badge</h2>
        <div {...stylex.attrs(styles.row)}>
          <Badge>Draft</Badge>
          <Badge tone="accent">In review</Badge>
          <Badge tone="warning">Pending</Badge>
          <Badge tone="success">Published</Badge>
          <Badge tone="danger">Failed</Badge>
        </div>
      </section>
      <section {...stylex.attrs(styles.section, styles.divider, feedback.paint)}>
        <h2 {...stylex.attrs(typography.section)}>Text</h2>
        <div {...stylex.attrs(styles.stack)}>
          <Text size="lg" strong>
            Workspace settings
          </Text>
          <Text>Choose a name for your workspace.</Text>
          <Text size="sm" tone="muted">
            You can change this later.
          </Text>
        </div>
      </section>
    </Card>
  )
}

function FormExample() {
  let input: HTMLInputElement | undefined
  const initial = 'Studio North'
  const [name, setName] = createSignal(initial)
  const [saved, setSaved] = createSignal(initial)
  const [invalid, setInvalid] = createSignal(false)
  const dirty = () => name() !== saved()

  return (
    <Card tone="raised">
      <div aria-hidden="true" {...stylex.attrs(styles.graphic, feedback.paint)}>
        <img src={import.meta.env.BASE_URL + 'brand/emspace.svg'} alt="" width="80" height="80" />
      </div>
      <form
        {...stylex.attrs(styles.form)}
        onSubmit={(event) => {
          event.preventDefault()
          const value = name().trim()
          if (!value) {
            setInvalid(true)
            input?.focus()
            return
          }
          setSaved(value)
          setName(value)
        }}
      >
        <div {...stylex.attrs(styles.between)}>
          <h2 {...stylex.attrs(typography.section)}>Card + Input</h2>
          <Badge role="status" tone={dirty() ? 'neutral' : 'success'}>
            {dirty() ? 'Unsaved' : 'Saved'}
          </Badge>
        </div>
        <Field
          id="workspace"
          label="Workspace name"
          description="Changes only last for this preview."
          error={invalid() ? 'Enter a workspace name.' : undefined}
        >
          {(attrs) => (
            <Input
              {...attrs}
              ref={(el) => {
                input = el
              }}
              value={name()}
              placeholder="Workspace name"
              maxlength={40}
              onInput={(e) => {
                setName(e.currentTarget.value)
                setInvalid(false)
              }}
            />
          )}
        </Field>
        <Card pad xstyle={styles.preview}>
          <Text size="sm" tone="muted">
            Current workspace
          </Text>
          <Text strong>{saved()}</Text>
        </Card>
        <div {...stylex.attrs(styles.row)}>
          <Button type="submit" disabled={!dirty()}>
            Save changes
          </Button>
          <Button
            tone="ghost"
            disabled={!dirty()}
            onClick={() => {
              setName(saved())
              setInvalid(false)
            }}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}

function Forms() {
  const [enabled, setEnabled] = createSignal(true)
  const [frequency, setFrequency] = createSignal('daily')
  const [handle, setHandle] = createSignal('studio north')
  const [mentions, setMentions] = createSignal(true)
  const [note, setNote] = createSignal('')
  const [channel, setChannel] = createSignal('Team')
  return (
    <div {...stylex.attrs(styles.grid)}>
      <Card tone="raised" xstyle={styles.panel}>
        <section {...stylex.attrs(styles.section)}>
          <h2 {...stylex.attrs(typography.section)}>Switch</h2>
          <label {...stylex.attrs(choice.label, styles.between)}>
            Email notifications
            <Switch checked={enabled()} onChange={(e) => setEnabled(e.currentTarget.checked)} />
          </label>
        </section>
        <section {...stylex.attrs(styles.section, styles.divider)}>
          <h2 {...stylex.attrs(typography.section)}>Checkbox</h2>
          <div {...stylex.attrs(styles.options)}>
            <label {...stylex.attrs(choice.label)}>
              <Checkbox
                name="mentions"
                checked={mentions()}
                onChange={(e) => setMentions(e.currentTarget.checked)}
                disabled={!enabled()}
              />
              Mentions
            </label>
            <label {...stylex.attrs(choice.label)}>
              <Checkbox name="replies" disabled={!enabled()} />
              Replies
            </label>
          </div>
        </section>
        <section {...stylex.attrs(styles.section, styles.divider)}>
          <h2 {...stylex.attrs(typography.section)}>Radio</h2>
          <div role="radiogroup" aria-label="Email frequency" {...stylex.attrs(styles.options)}>
            <label {...stylex.attrs(choice.label)}>
              <Radio
                name="frequency"
                value="daily"
                checked={frequency() === 'daily'}
                onChange={(e) => setFrequency(e.currentTarget.value)}
                disabled={!enabled()}
              />
              Daily
            </label>
            <label {...stylex.attrs(choice.label)}>
              <Radio
                name="frequency"
                value="weekly"
                checked={frequency() === 'weekly'}
                onChange={(e) => setFrequency(e.currentTarget.value)}
                disabled={!enabled()}
              />
              Weekly
            </label>
          </div>
        </section>
        <section {...stylex.attrs(styles.section, styles.divider)}>
          <h2 {...stylex.attrs(typography.section)}>Field</h2>
          <Field
            label="Handle"
            description="Use letters, numbers or hyphens."
            error={
              handle() && !/^[a-z0-9-]+$/i.test(handle())
                ? 'Use letters, numbers or hyphens only.'
                : undefined
            }
          >
            {(attrs) => (
              <Input
                {...attrs}
                placeholder="studio-north"
                value={handle()}
                onInput={(e) => setHandle(e.currentTarget.value)}
              />
            )}
          </Field>
        </section>
      </Card>
      <Card tone="raised" xstyle={styles.form}>
        <h2 {...stylex.attrs(typography.section)}>Select + Textarea</h2>
        <Field label="Audience">
          {(attrs) => (
            <Select
              {...attrs}
              value={channel()}
              onChange={(e) => setChannel(e.currentTarget.value)}
            >
              <option>Team</option>
              <option>Everyone</option>
              <option>Only me</option>
            </Select>
          )}
        </Field>
        <Field label="Update" detail={note().length + ' / 160'} description="Up to 160 characters.">
          {(attrs) => (
            <Textarea
              {...attrs}
              maxlength={160}
              placeholder="What’s new?"
              value={note()}
              onInput={(e) => setNote(e.currentTarget.value)}
            />
          )}
        </Field>
        <div {...stylex.attrs(styles.between)}>
          <Badge tone="accent" align="text">
            {channel()}
          </Badge>
          <Button
            tone="secondary"
            size="sm"
            disabled={!note() && channel() === 'Team'}
            onClick={() => {
              setChannel('Team')
              setNote('')
            }}
          >
            Reset
          </Button>
        </div>
      </Card>
    </div>
  )
}

function Interactions() {
  const original = 'Design library'
  const [name, setName] = createSignal(original)
  const [draft, setDraft] = createSignal(original)
  const [open, setOpen] = createSignal(false)
  const [favorite, setFavorite] = createSignal(false)
  const canSave = () => {
    const next = draft().trim()
    return next.length > 0 && next !== name()
  }
  const rename = () => {
    setDraft(name())
    setOpen(true)
  }
  const actions = [
    {
      group: 'Manage',
      items: [
        { label: 'Rename', shortcut: 'R', onSelect: rename },
        {
          label: 'Use preset',
          items: ['Website', 'Mobile app'].map((label) => ({
            label,
            onSelect: () => setName(label),
          })),
        },
      ],
    },
    { label: 'Toggle favorite', onSelect: () => setFavorite((value) => !value) },
    {
      label: 'Reset project',
      onSelect: () => {
        setName(original)
        setFavorite(false)
      },
    },
  ]
  return (
    <div {...stylex.attrs(styles.grid)}>
      <Card tone="raised" xstyle={styles.panel}>
        <section {...stylex.attrs(styles.section)}>
          <h2 {...stylex.attrs(typography.section)}>Dialog + Menu</h2>
          <Card pad xstyle={styles.preview} aria-live="polite">
            <Text tone="muted" size="sm">
              {favorite() ? '★ Favorite project' : 'Project'}
            </Text>
            <Text strong>{name()}</Text>
          </Card>
          <div {...stylex.attrs(styles.row)}>
            <Button onClick={rename}>Edit name</Button>
            <Menu label="Actions" items={actions} />
          </div>
          <Dialog open={open()} onClose={() => setOpen(false)} title="Rename project">
            <form
              {...stylex.attrs(styles.dialogForm)}
              onSubmit={(e) => {
                e.preventDefault()
                if (!canSave()) return
                setName(draft().trim())
                setOpen(false)
              }}
            >
              <Field label="Project name" required>
                {(attrs) => (
                  <Input
                    autofocus
                    {...attrs}
                    maxlength={40}
                    value={draft()}
                    onInput={(e) => setDraft(e.currentTarget.value)}
                  />
                )}
              </Field>
              <div {...stylex.attrs(styles.row, styles.dialogActions)}>
                <Button tone="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!canSave()}>
                  Save
                </Button>
              </div>
            </form>
          </Dialog>
        </section>
        <section {...stylex.attrs(styles.section, styles.divider)}>
          <h2 {...stylex.attrs(typography.section)}>Tooltip</h2>
          <div {...stylex.attrs(styles.row)}>
            <Tooltip text={favorite() ? 'Remove from favorites' : 'Add to favorites'}>
              {(id) => (
                <Button
                  tone="secondary"
                  aria-describedby={id}
                  aria-pressed={favorite() ? 'true' : 'false'}
                  onClick={() => setFavorite((value) => !value)}
                >
                  <Icon name="star" size={16} filled={favorite()} />
                  Favorite
                </Button>
              )}
            </Tooltip>
          </div>
        </section>
      </Card>
      <Card tone="raised" xstyle={styles.panel}>
        <section {...stylex.attrs(styles.section)}>
          <h2 {...stylex.attrs(typography.section)}>Accordion</h2>
          <div>
            <Accordion name="guide" summary="How do tabs work?" open>
              Use the left and right arrow keys to change tabs. Your edits stay in place when you
              switch.
            </Accordion>
            <Accordion name="guide" summary="Where are edits saved?" xstyle={styles.divider}>
              Edits stay in this preview. Reload the page to start over.
            </Accordion>
            <Accordion name="guide" summary="Can I reduce motion?" xstyle={styles.divider}>
              Turn on reduced motion in your device settings. The controls will switch states
              instantly.
            </Accordion>
          </div>
        </section>
      </Card>
    </div>
  )
}

const sections = [
  {
    value: 'basics',
    label: 'Basics',
    panel: () => (
      <div {...stylex.attrs(styles.grid)}>
        <Samples />
        <FormExample />
      </div>
    ),
  },
  { value: 'forms', label: 'Forms', panel: () => <Forms /> },
  { value: 'feedback', label: 'Feedback', panel: () => <Feedback /> },
  { value: 'data', label: 'Data', panel: () => <DataExamples /> },
  { value: 'interactions', label: 'Interactions', panel: () => <Interactions /> },
]

export default function Playground() {
  return (
    <Page
      title="Playground"
      description="Try several components together. Switching tabs keeps your edits in place."
    >
      <Tabs lazy label="Component groups" items={sections} variant="compact" xstyle={styles.tabs} />
    </Page>
  )
}
