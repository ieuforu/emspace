import { createMemo, createSignal, For } from 'solid-js'
import { createClipboard } from '../studio/theme'
import {
  Button,
  Icon,
  Input,
  Select,
  Slider,
  Switch,
  Table,
  Tabs,
  Text,
  Textarea,
  readingScale,
  type IconProps,
} from 'emspace'
import './typography.css'

const stories = {
  'zh-CN': {
    title: '沿海慢车',
    intro:
      '早上 6:18，海边的小站还没开灯。站长把一块写着「往东港」的木牌挂上车门，转身去给窗台上的薄荷浇水。',
    heading: '靠海的那一侧',
    body: '车票上只印了一个座位号，12A。过了第三个隧道，海突然出现在左手边。对面的老人把报纸对折，往里挪了挪，让我坐到窗边。',
    end: '这段路只有 38 公里。慢车要走一个半小时，刚好够看完一场涨潮。',
    ...readingScale.cjk,
  },
  en: {
    title: 'The coastal local',
    intro:
      'At 6:18 the platform was still dark. The stationmaster hung a wooden sign on the carriage door, then turned back to water the mint on the sill.',
    heading: 'On the side facing the sea',
    body: 'My ticket said 12A. Just past the third tunnel, the sea came into view on the left. The man across the aisle folded his paper in half and moved over so I could sit by the window.',
    end: 'The line runs for just 38 kilometres. The local takes an hour and a half, long enough to watch the tide come in.',
    ...readingScale.latin,
  },
}
type Language = keyof typeof stories

// A small, single-ink illustration for the travel column.
function Coast() {
  return (
    <div class="ty-folio" aria-hidden="true">
      <span>
        Field notes<span> / 03</span>
      </span>
      <svg width="148" height="48" viewBox="0 0 148 48" fill="none">
        <circle cx="97" cy="14" r="9.5" fill="currentColor" opacity=".33" />
        <path
          fill="currentColor"
          d="M2 34q9-4 15-4c9-8 16-4 22-8 8-6 15-2 21-7l9 5c8 1 11 7 16 7l12 7H2Z"
        />
        <path
          stroke="currentColor"
          stroke-linecap="round"
          d="M1 34.5h146M13 38h48m5 0h14m8 0h14m12 0h19M42 41.5h27m9 0h7m16 0h19m-54 3h10m11 0h16M58 16V5h5v12m-6-12 3.5-3L64 5zM57 9h7m54 23v-9l-6 9zm2 0h5l-5-6z"
        />
      </svg>
    </div>
  )
}

function Reading() {
  const { copy, Feedback } = createClipboard()
  const [language, setLanguage] = createSignal<Language>('zh-CN')
  const story = () => stories[language()]
  const [drafts, setDrafts] = createSignal({ 'zh-CN': stories['zh-CN'].body, en: stories.en.body })
  const [width, setWidth] = createSignal<number>()
  const [leading, setLeading] = createSignal<number>()
  const [plain, setPlain] = createSignal(false)
  const measure = () => (width() ?? story().width) + story().unit
  const lineHeight = () => leading() ?? story().leading
  function changeText(value: string) {
    setDrafts((prev) => ({ ...prev, [language()]: value }))
  }
  function resetSpacing() {
    setWidth(undefined)
    setLeading(undefined)
  }
  function copyLayout() {
    const paragraphs = [
      story().title,
      story().intro,
      story().heading,
      drafts()[language()],
      story().end,
    ]
    const tags = ['h2', 'p', 'h3', 'p', 'p']
    const content = paragraphs
      .map((text, i) => `  <${tags[i]}>{${JSON.stringify(text)}}</${tags[i]}>`)
      .join('\n')
    void copy(`<article data-ui-prose lang="${language()}" style={{ "--ui-measure": "${measure()}", "--ui-leading": "${lineHeight()}" }}>
${content}
</article>`)
  }
  return (
    <div class="ty-layout">
      <div class="ty-sheet">
        <article
          class="ty-column"
          lang={language()}
          data-ui-prose
          style={{
            '--ui-measure': width() ? measure() : undefined,
            '--ui-leading': leading()?.toString(),
          }}
        >
          {plain() ? null : <Coast />}

          <h2>{story().title}</h2>
          <p>{story().intro}</p>
          <h3>{story().heading}</h3>
          <p>{drafts()[language()]}</p>
          <p>{story().end}</p>
        </article>
      </div>
      <div class="ty-tools" role="group" aria-label="Reading settings">
        <label>
          Language
          <Select
            value={language()}
            onChange={(e) => {
              setLanguage(e.currentTarget.value === 'en' ? 'en' : 'zh-CN')
              resetSpacing()
            }}
          >
            <option value="zh-CN">中文 · Chinese</option>
            <option value="en">English</option>
          </Select>
        </label>
        <label>
          <span>
            Max line length <output>{measure()}</output>
          </span>
          <Slider
            aria-label="Max line length"
            min={language() === 'en' ? 32 : 16}
            max={language() === 'en' ? 72 : 44}
            value={width() ?? story().width}
            aria-valuetext={measure()}
            onInput={(e) => setWidth(e.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          <span>
            Line height <output>{lineHeight().toFixed(2)}</output>
          </span>
          <Slider
            aria-label="Line height"
            min={1.35}
            max={2.1}
            step={0.05}
            value={lineHeight()}
            onInput={(e) => setLeading(e.currentTarget.valueAsNumber)}
          />
        </label>
        <label class="ty-check">
          Text only <Switch checked={plain()} onChange={(e) => setPlain(e.currentTarget.checked)} />
        </label>
        <details>
          <summary>Edit paragraph</summary>
          <Textarea
            lang={language()}
            rows={5}
            aria-label="Sample paragraph"
            value={drafts()[language()]}
            onInput={(e) => changeText(e.currentTarget.value)}
          />
        </details>
        <div class="ty-actions">
          <Button tone="secondary" onClick={copyLayout}>
            <Icon name="copy" size={16} /> Copy JSX
          </Button>
          <Button
            tone="ghost"
            onClick={() => {
              resetSpacing()
              setPlain(false)
              changeText(story().body)
            }}
          >
            Reset
          </Button>
        </div>
      </div>
      <Feedback />
    </div>
  )
}

const fares = [
  { item: 'Rail pass', time: '06:18', cents: 12850 },
  { item: 'Coffee', time: '07:04', cents: 1800 },
  { item: 'Transfer', time: '08:09', cents: 0 },
  { item: 'Refund', time: '09:42', cents: -1150 },
  { item: 'Hotel', time: '16:36', cents: 108800 },
]
const total = fares.reduce((sum, fare) => sum + fare.cents, 0)
function Numbers() {
  const [locale, setLocale] = createSignal('zh-CN')
  const currency = createMemo(
    () =>
      new Intl.NumberFormat(locale(), {
        style: 'currency',
        currency: 'CNY',
        currencyDisplay: 'narrowSymbol',
      }),
  )
  const [density, setDensity] = createSignal('')
  return (
    <div class="ty-layout">
      <div class="ty-sheet" data-density={density() || undefined}>
        <div class="ty-total">
          <Text tone="muted" variant="body-sm">
            Travel expenses · CNY
          </Text>
          <Text variant="display-sm" numeric="tabular">
            {currency().format(total / 100)}
          </Text>
        </div>
        <Table
          rows={fares}
          label="Travel expenses"
          columns={[
            { label: 'Item', cell: (row) => row.item },
            {
              label: 'Time',
              numeric: true,
              compare: (a, b) => a.time.localeCompare(b.time),
              cell: (row) => row.time,
            },
            {
              label: 'Amount',
              numeric: true,
              compare: (a, b) => a.cents - b.cents,
              cell: (row) => currency().format(row.cents / 100),
            },
          ]}
        />
      </div>
      <div class="ty-tools">
        <label>
          Number format
          <Select value={locale()} onChange={(e) => setLocale(e.currentTarget.value)}>
            <option value="zh-CN">中文 · China</option>
            <option value="de-DE">Deutsch · Germany</option>
            <option value="fr-FR">Français · France</option>
          </Select>
        </label>
        <label>
          Row density
          <Select value={density()} onChange={(e) => setDensity(e.currentTarget.value)}>
            <option value="">Use theme</option>
            <option value="compact">Compact</option>
            <option value="default">Default</option>
            <option value="comfortable">Comfortable</option>
          </Select>
        </label>
        <p>
          Compare times and amounts down each column. Tabular figures give each digit the same width
          in supported fonts. Sort by amount to check refunds and zero values.
        </p>
      </div>
    </div>
  )
}

function Alignment() {
  const weights = ['regular', 'medium', 'bold'] as const
  const [weight, setWeight] = createSignal<NonNullable<IconProps['weight']>>('medium')
  const [guides, setGuides] = createSignal(true)
  const [saved, setSaved] = createSignal(false)
  const [title, setTitle] = createSignal('Coastal local')
  return (
    <div class="ty-layout">
      <div class="ty-sheet ty-rows" data-guides={guides() ? 'true' : 'false'}>
        <For each={['compact', 'default', 'comfortable']}>
          {(density) => (
            <div data-density={density}>
              <Text variant="secondary" tone="muted">
                {density}
              </Text>
              <div class="ty-row">
                <Input
                  aria-label={density + ' title'}
                  value={title()}
                  onInput={(e) => setTitle(e.currentTarget.value)}
                />
                <Button
                  aria-pressed={saved() ? 'true' : 'false'}
                  tone={saved() ? 'primary' : 'secondary'}
                  onClick={() => setSaved((s) => !s)}
                >
                  <Icon
                    name="star"
                    size={density === 'compact' ? 14 : density === 'comfortable' ? 18 : 16}
                    weight={weight()}
                    filled={saved()}
                  />
                  {saved() ? 'Saved' : 'Save'}
                </Button>
              </div>
            </div>
          )}
        </For>
      </div>
      <div class="ty-tools">
        <label>
          Icon weight
          <Select
            value={weight()}
            onChange={(e) =>
              setWeight(weights.find((w) => w === e.currentTarget.value) ?? 'medium')
            }
          >
            <For each={weights}>{(w) => <option value={w}>{w}</option>}</For>
          </Select>
        </label>
        <label class="ty-check">
          Center guides{' '}
          <Switch checked={guides()} onChange={(e) => setGuides(e.currentTarget.checked)} />
        </label>
        <p>
          Type a label in any row. Compare the text and star against the center line, then hide the
          guides and check how they look together.
        </p>
      </div>
    </div>
  )
}

export function Typography() {
  return (
    <div class="ty">
      <Tabs
        label="Typography examples"
        lazy
        items={[
          { value: 'reading', label: 'Reading', panel: Reading },
          { value: 'numbers', label: 'Numbers', panel: Numbers },
          { value: 'alignment', label: 'Alignment', panel: Alignment },
        ]}
      />
    </div>
  )
}
