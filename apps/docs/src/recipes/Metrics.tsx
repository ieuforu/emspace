import { createMemo, createSignal, For } from 'solid-js'
import { Button, Select, Slider, Table, type TableColumn } from 'emspace'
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

const date = (day: number) => 'Sep ' + day
const delta = (current: number, previous: number) => {
  const diff = ((current - previous) * 100) / previous
  return (diff > 0 ? '+' : '') + diff.toFixed(1) + '%'
}

export function Metrics() {
  const [period, setPeriod] = createSignal(30)
  const [measure, setMeasure] = createSignal<Metric>('sessions')
  const [offset, setOffset] = createSignal(0)
  const recent = createMemo(() => series.slice(-period()))
  const previous = createMemo(() => sum(series.slice(-period() * 2, -period()).flat()))
  const totals = createMemo(() => sum(recent().flat()))
  const channels = createMemo(() =>
    sources.map((source, i) => ({
      source,
      ...sum(recent().map((row) => row[i])),
    })),
  )
  const values = createMemo(() => recent().map((row) => sum(row)[measure()]))
  const max = createMemo(() => Math.max(...values()) * 1.1)
  const points = createMemo(() =>
    values().map((v, i) => ({
      x: (i / (period() - 1)) * 100,
      y: (1 - v / max()) * 100,
    })),
  )
  const path = createMemo(
    () =>
      'M' +
      points()
        .map((p) => p.x + ' ' + p.y)
        .join('L'),
  )
  const index = () => period() - 1 - offset()
  const current = () => date(30 - offset()) + ' · ' + format(values()[index()])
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
              <span data-gain={totals()[item.key] >= previous()[item.key] ? 'true' : 'false'}>
                {delta(totals()[item.key], previous()[item.key])}
              </span>
            </Button>
          )}
        </For>
      </div>
      <div class="metrics-plot">
        <div class="metrics-details">
          <span>vs. previous {period()} days</span>
          <span>{current()}</span>
        </div>
        <div class="metrics-area">
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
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
            aria-valuetext={current()}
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
