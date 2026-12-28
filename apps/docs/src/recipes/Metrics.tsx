import { createMemo, createSignal, For } from 'solid-js'
import { Button, Select, Slider, Switch, Table, type TableColumn } from 'emspace'
import { themes } from './themes'
import './Metrics.css'

type Counts = { sessions: number; signups: number; upgrades: number }
type Channel = Counts & { source: string }
type Metric = keyof Counts
const metrics: { key: Metric; label: string }[] = [
  { key: 'sessions', label: 'Sessions' },
  { key: 'signups', label: 'Signups' },
  { key: 'upgrades', label: 'Upgrades' },
]
const format = new Intl.NumberFormat('en-US').format

function sum(values: Counts[]) {
  return values.reduce(
    (acc, v) => ({
      sessions: acc.sessions + v.sessions,
      signups: acc.signups + v.signups,
      upgrades: acc.upgrades + v.upgrades,
    }),
    { sessions: 0, signups: 0, upgrades: 0 },
  )
}

// One fixture feeds the chart, period comparisons, and channel breakdown.
const sources = ['Organic search', 'Direct', 'Referral', 'Social', 'Newsletter']
const series = Array.from({ length: 60 }, (_, day) =>
  sources.map((_, c) => {
    const base = [420, 285, 210, 160, 98][c]
    const weekly = [0.94, 1.12, 1.04, 1.22, 0.9, 0.66, 0.74][day % 7]
    const sessions = Math.round(
      base * (1 + day / 160) * weekly * (1 + Math.sin(day * 2.2 + c) * 0.23),
    )
    const signups = Math.round(sessions * (0.051 + c * 0.009 + Math.cos(day * 0.6 + c) * 0.017))
    const upgrades = Math.round(signups * (0.23 + Math.sin(day * 1.2 + c) * 0.075))
    return { sessions, signups, upgrades }
  }),
)

const date = (day: number) => (day > 0 ? 'Sep ' + day : 'Aug ' + (31 + day))
const delta = (current: number, previous: number) => {
  const diff = ((current - previous) * 100) / previous
  return (diff > 0 ? '+' : '') + diff.toFixed(1) + '%'
}

export function Metrics() {
  const [compare, setCompare] = createSignal(true)
  const [period, setPeriod] = createSignal(30)
  const [measure, setMeasure] = createSignal<Metric>('sessions')
  const [offset, setOffset] = createSignal(0)
  const recent = createMemo(() => series.slice(-period()))
  const prior = createMemo(() => series.slice(-period() * 2, -period()))
  const previous = createMemo(() => sum(prior().flat()))
  const totals = createMemo(() => sum(recent().flat()))
  const channels = createMemo(() =>
    sources.map((source, i) => ({
      source,
      ...sum(recent().map((row) => row[i])),
    })),
  )
  const values = createMemo(() => recent().map((row) => sum(row)[measure()]))
  const baseline = createMemo(() => prior().map((row) => sum(row)[measure()]))
  const max = createMemo(() => Math.max(...values(), ...(compare() ? baseline() : [])) * 1.1)
  const point = (value: number, i: number) => ({
    x: (i / (period() - 1)) * 100,
    y: (1 - value / max()) * 100,
  })
  const points = createMemo(() => values().map(point))
  const line = (data: { x: number; y: number }[]) =>
    'M' + data.map((p) => p.x + ' ' + p.y).join('L')
  const path = createMemo(() => line(points()))
  const reference = createMemo(() => line(baseline().map(point)))
  const index = () => period() - 1 - offset()
  const current = () => date(30 - offset()) + ' · ' + format(values()[index()])
  const comparison = () => date(30 - offset() - period()) + ' · ' + format(baseline()[index()])
  const columns: TableColumn<Channel>[] = [
    {
      label: 'Source',
      compare: (a, b) => a.source.localeCompare(b.source),
      cell: (row) => (
        <div class="metrics-source">
          <div style={{ width: (row[measure()] / totals()[measure()]) * 100 + '%' }} />
          <span>{row.source}</span>
        </div>
      ),
    },
    ...metrics.map(({ key, label }) => ({
      label,
      numeric: true,
      compare: (a: Channel, b: Channel) => a[key] - b[key],
      cell: (row: Channel) => (
        <span data-emphasis={measure() === key ? 'true' : 'false'}>{format(row[key])}</span>
      ),
    })),
  ]
  return (
    <section class="metrics" {...themes.metrics} aria-label="Acquisition">
      <div class="metrics-head">
        <h2>Acquisition</h2>
        <div>Sep {31 - period()} – 30, 2026</div>
        <Select
          aria-label="Reporting period"
          value={period()}
          onChange={(e) => {
            setPeriod(Number(e.currentTarget.value))
            setOffset(0)
          }}
        >
          <For each={[7, 14, 30]}>{(days) => <option value={days}>{days} days</option>}</For>
        </Select>
      </div>
      <div class="metrics-kpis" role="group" aria-label="Metric">
        <For each={metrics}>
          {(item) => (
            <Button
              aria-pressed={measure() === item.key ? 'true' : 'false'}
              tone="ghost"
              onClick={() => setMeasure(item.key)}
            >
              <span>{item.label}</span>
              <strong>{format(totals()[item.key])}</strong>
              {compare() && (
                <span data-gain={totals()[item.key] >= previous()[item.key] ? 'true' : 'false'}>
                  {delta(totals()[item.key], previous()[item.key])}
                </span>
              )}
            </Button>
          )}
        </For>
      </div>
      <div class="metrics-plot">
        <div class="metrics-details">
          <label>
            <Switch
              aria-label="Compare previous period"
              checked={compare()}
              onChange={(e) => setCompare(e.currentTarget.checked)}
            />
            Previous {period()} days
          </label>
          <div class="metrics-values">
            <span>{current()}</span>
            {compare() && <span>{comparison()}</span>}
          </div>
        </div>
        <div class="metrics-area">
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
            {compare() && (
              <path
                d={reference()}
                fill="none"
                stroke="var(--ui-muted)"
                stroke-width="1.5"
                stroke-dasharray="4 4"
                vector-effect="non-scaling-stroke"
              />
            )}
            <path d={path() + 'L100 100H0Z'} fill="currentColor" opacity=".1" />
            <path
              d={path()}
              fill="none"
              stroke="currentColor"
              stroke-width="2.25"
              stroke-linejoin="round"
              vector-effect="non-scaling-stroke"
            />
          </svg>
          <div style={{ left: points()[index()].x + '%' }}>
            <i style={{ top: points()[index()].y + '%' }} />
          </div>
          <Slider
            min={0}
            max={period() - 1}
            value={index()}
            step={1}
            aria-valuetext={compare() ? current() + ' versus ' + comparison() : current()}
            aria-label={'Daily ' + measure()}
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse') return
              const rect = e.currentTarget.getBoundingClientRect()
              const fraction = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
              setOffset(Math.round((period() - 1) * (1 - fraction)))
            }}
            onInput={(e) => setOffset(period() - 1 - e.currentTarget.valueAsNumber)}
          />
        </div>
        <div class="metrics-ticks">
          <For each={[0, 1, 2, 3]}>
            {(tick) => <span>{date(31 - period() + Math.round(((period() - 1) * tick) / 3))}</span>}
          </For>
        </div>
      </div>
      <Table label="Acquisition by source" rows={channels()} columns={columns} />
    </section>
  )
}
