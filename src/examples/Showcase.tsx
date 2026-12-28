import * as stylex from '@stylexjs/stylex'
import { createSignal } from 'solid-js'
import {
  Alert,
  Avatar,
  Button,
  Card,
  Combobox,
  Command,
  createToaster,
  DatePicker,
  Drawer,
  Field,
  Popover,
  Progress,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Table,
  Text,
  Toast,
  Switch,
} from '../ui'
import { choice, typography } from '../ui/base'
import { space } from '../ui/tokens.stylex'

const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0,1fr)', '@media (min-width:48rem)': '1.25fr 1fr' },
    gap: space.xl,
    marginTop: space.xl,
    alignItems: 'start',
  },
  stack: { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: space.lg },
  panel: { padding: space.xl, gap: space.xl },
  row: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space.md },
  spread: { justifyContent: 'space-between' },
  line: { display: 'grid', gap: space.sm, flex: 1 },
  short: { width: '66%' },
})
const members = [
  { label: 'Maya Chen', value: 'maya', role: 'Design' },
  { label: 'Theo Kim', value: 'theo', role: 'Engineering' },
  { label: 'Alex Rivera', value: 'alex', role: 'Product' },
]
const columns = [
  {
    label: 'Member',
    cell: (person: (typeof members)[number]) => person.label,
    compare: (a: (typeof members)[number], b: (typeof members)[number]) =>
      a.label.localeCompare(b.label),
  },
  { label: 'Team', cell: (person: (typeof members)[number]) => person.role },
]
export function Feedback() {
  const toast = createToaster()
  const [progress, setProgress] = createSignal(65)
  const [loading, setLoading] = createSignal(true)
  return (
    <div {...stylex.attrs(styles.grid)}>
      <Card tone="raised" xstyle={[styles.stack, styles.panel]}>
        <section {...stylex.attrs(styles.stack)}>
          <h2 {...stylex.attrs(typography.section)}>Alert</h2>
          <Alert title="Preview mode">Only you can see these changes.</Alert>
          <Alert tone="success">All files are up to date.</Alert>
          <Alert tone="danger">This invitation has expired.</Alert>
        </section>
        <Separator />
        <section {...stylex.attrs(styles.stack)}>
          <h2 {...stylex.attrs(typography.section)}>Toast</h2>
          <div>
            <Button tone="secondary" onClick={() => toast.show('Changes saved')}>
              Show notification
            </Button>
          </div>
        </section>
      </Card>
      <Card tone="raised" xstyle={[styles.stack, styles.panel]}>
        <section {...stylex.attrs(styles.stack)}>
          <div {...stylex.attrs(styles.row, styles.spread)}>
            <h2 {...stylex.attrs(typography.section)}>Avatar & Skeleton</h2>
            <label {...stylex.attrs(choice.label)}>
              <Switch checked={loading()} onChange={(e) => setLoading(e.currentTarget.checked)} />
              Loading
            </label>
          </div>
          <div {...stylex.attrs(styles.row)} aria-busy={loading() ? 'true' : 'false'}>
            {loading() ? (
              <>
                <Skeleton round />
                <div {...stylex.attrs(styles.line)}>
                  <Skeleton />
                  <Skeleton xstyle={styles.short} />
                </div>
              </>
            ) : (
              <>
                <Avatar name="Maya Chen" />
                <div {...stylex.attrs(styles.line)}>
                  <Text strong>Maya Chen</Text>
                  <Text size="sm" tone="muted">
                    Design
                  </Text>
                </div>
              </>
            )}
          </div>
        </section>
        <Separator />
        <section {...stylex.attrs(styles.stack)}>
          <h2 {...stylex.attrs(typography.section)}>Spinner & Separator</h2>
          <div {...stylex.attrs(styles.row)}>
            <Spinner label="Loading" />
            <Separator vertical />
            <Button disabled>
              <Spinner size={16} />
              Saving…
            </Button>
          </div>
        </section>
        <Separator />
        <section {...stylex.attrs(styles.stack)}>
          <div {...stylex.attrs(styles.row, styles.spread)}>
            <h2 {...stylex.attrs(typography.section)}>Slider & Progress</h2>
            <Text tone="muted">{progress()}%</Text>
          </div>
          <Slider
            aria-label="Completion"
            value={progress()}
            onInput={(e) => setProgress(e.currentTarget.valueAsNumber)}
          />
          <Progress label="Completion" value={progress()} />
        </section>
      </Card>
      <Toast toaster={toast} />
    </div>
  )
}
export function DataExamples() {
  const [owner, setOwner] = createSignal('maya')
  const [date, setDate] = createSignal('')
  const [drawer, setDrawer] = createSignal(false)
  const [command, setCommand] = createSignal(false)
  return (
    <div {...stylex.attrs(styles.grid)}>
      <Card tone="raised" xstyle={[styles.stack, styles.panel]}>
        <section {...stylex.attrs(styles.stack)}>
          <h2 {...stylex.attrs(typography.section)}>Combobox</h2>
          <Combobox label="Member" options={members} value={owner()} onValueChange={setOwner} />
        </section>
        <Separator />
        <section {...stylex.attrs(styles.stack)}>
          <h2 {...stylex.attrs(typography.section)}>DatePicker</h2>
          <DatePicker label="Due date" value={date()} onValueChange={setDate} />
        </section>
        <Separator />
        <section {...stylex.attrs(styles.stack)}>
          <h2 {...stylex.attrs(typography.section)}>Popover, Drawer & Command</h2>
          <div {...stylex.attrs(styles.row)}>
            <Popover label="Details">
              {(close) => (
                <div {...stylex.attrs(styles.stack)}>
                  <Text strong>{members.find((m) => m.value === owner())?.label}</Text>
                  <Text tone="muted">{date() || 'No due date'}</Text>
                  <Button size="sm" onClick={close}>
                    Done
                  </Button>
                </div>
              )}
            </Popover>
            <Button tone="secondary" onClick={() => setDrawer(true)}>
              Open drawer
            </Button>
            <Button tone="secondary" onClick={() => setCommand(true)}>
              Commands
            </Button>
          </div>
        </section>
      </Card>
      <Card tone="raised" xstyle={[styles.stack, styles.panel]}>
        <h2 {...stylex.attrs(typography.section)}>Table</h2>
        <Table label="Team members" rows={members} columns={columns} />
      </Card>
      <Drawer title="Assignment" open={drawer()} onClose={() => setDrawer(false)}>
        <div {...stylex.attrs(styles.stack)}>
          <Field label="Assigned to">
            {(attrs) => (
              <Combobox
                {...attrs}
                label="Assigned to"
                options={members}
                value={owner()}
                onValueChange={setOwner}
              />
            )}
          </Field>
          <Field label="Due date">
            {(attrs) => (
              <DatePicker {...attrs} label="Due date" value={date()} onValueChange={setDate} />
            )}
          </Field>
          <Button onClick={() => setDrawer(false)}>Done</Button>
        </div>
      </Drawer>
      <Command
        title="Commands"
        open={command()}
        onClose={() => setCommand(false)}
        options={[
          { label: 'Edit assignment', value: 'edit' },
          { label: 'Clear due date', value: 'clear' },
        ]}
        onSelect={(id) => {
          if (id === 'edit') setDrawer(true)
          else setDate('')
        }}
      />
    </div>
  )
}
