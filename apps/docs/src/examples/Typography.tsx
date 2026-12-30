import { createMemo, createSignal, For, onSettled } from 'solid-js'
import { useLocation, useNavigate } from '@solidjs/router'
import { paths } from '../router'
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
  typeScale,
  type IconProps,
} from 'emspace'
import './typography.css'

const stories = {
  'zh-CN': {
    lang: 'zh-CN',
    title: '沿海慢车',
    intro:
      '早上 6:18，海边的小站还没开灯。站长把一块写着「往东港」的木牌挂上车门，转身去给窗台上的薄荷浇水。',
    heading: '靠海的那一侧',
    body: '车票上只印了一个座位号，12A。过了第三个隧道，海突然出现在左手边。对面的老人把报纸对折，往里挪了挪，让我坐到窗边。',
    end: '这段路只有 38 公里。慢车要走一个半小时，刚好够看完一场涨潮。',
    ...readingScale.cjk,
  },
  mixed: {
    lang: 'zh-CN',
    title: '去东港的 Local 03',
    intro: '「东港」下面印着Donggang。慢车06:18发车，全程 38 km。',
    heading: '12A，靠海的座位',
    body: '检票员用铅笔在票背画了一条线，从North Pier到东港。过了第3个隧道，左边就是海。他在隧道口点了一个小圆点，写下「Look left」。',
    end: '07:48到站。我把这张票夹进了随身的Field Notes里。',
    ...readingScale.cjk,
  },
  en: {
    lang: 'en',
    title: 'The coastal local',
    intro:
      'At 6:18 the platform was still dark. The stationmaster hung a wooden sign on the carriage door, then turned back to water the mint on the sill.',
    heading: 'On the side facing the sea',
    body: 'My ticket said 12A. Just past the third tunnel, the sea came into view on the left. The man across the aisle folded his paper in half and moved over so I could sit by the window.',
    end: 'The line runs for just 38 kilometres. The local takes an hour and a half, long enough to watch the tide come in.',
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

const textRoles = ['caption', 'secondary', 'body-sm', 'body', 'body-lg'] as const

function Scale() {
  const [role, setRole] = createSignal<(typeof textRoles)[number]>('body-lg')
  const [language, setLanguage] = createSignal<Language>('mixed')
  const [strong, setStrong] = createSignal(false)
  const [lines, setLines] = createSignal(false)
  const story = () => stories[language()]
  const metric = () => typeScale[role()]
  const { copy, Feedback } = createClipboard()

  return (
    <div class="ty-layout">
      <article
        class="ty-sheet ty-scale"
        lang={story().lang}
        data-lines={lines() ? 'true' : 'false'}
      >
        <Coast />
        <h2>
          <Text variant="title">{story().title}</Text>
        </h2>
        <Text variant={role()} strong={strong()}>
          {story().body}
        </Text>
        <div class="ty-facts">
          <div>
            <Icon name="sun" size={metric().lineHeight - 2} />
            <Text variant={role()} strong={strong()}>
              {language() === 'en' ? 'Departure' : '发车'} · 06:18
            </Text>
          </div>
          <div>
            <Icon name="star" size={metric().lineHeight - 2} />
            <Text variant={role()} strong={strong()}>
              {language() === 'en' ? 'Window seat' : '靠窗座位'} · 12A
            </Text>
          </div>
        </div>
      </article>
      <div class="ty-tools">
        <label>
          Text role
          <Select
            value={role()}
            onChange={(e) => setRole(textRoles[e.currentTarget.selectedIndex])}
          >
            <For each={textRoles}>
              {(name) => (
                <option value={name}>
                  {name} · {typeScale[name].size}/{typeScale[name].lineHeight}
                </option>
              )}
            </For>
          </Select>
        </label>
        <label>
          Language
          <Select
            value={language()}
            onChange={(e) => setLanguage(e.currentTarget.value as Language)}
          >
            <option value="zh-CN">中文</option>
            <option value="mixed">中文 + English</option>
            <option value="en">English</option>
          </Select>
        </label>
        <label class="ty-check">
          Semibold
          <Switch checked={strong()} onChange={(e) => setStrong(e.currentTarget.checked)} />
        </label>
        <label class="ty-check">
          Line guides
          <Switch checked={lines()} onChange={(e) => setLines(e.currentTarget.checked)} />
        </label>
        <p aria-live="polite">
          {metric().size}px / {metric().lineHeight}px · weight {strong() ? 600 : metric().weight}
        </p>
        <div class="ty-actions">
          <Button
            tone="secondary"
            onClick={() =>
              copy(
                `<Text lang="${story().lang}" variant="${role()}"${strong() ? ' strong' : ''}>${story().body}</Text>`,
              )
            }
          >
            <Icon name="copy" size={16} /> Copy JSX
          </Button>
          <a class="ds-anchor" href={paths.tokens() + '#type-scale'}>
            All sizes <Icon name="arrowRight" size={15} />
          </a>
        </div>
        <Feedback />
      </div>
    </div>
  )
}

function Reading() {
  const { copy, Feedback } = createClipboard()
  const [language, setLanguage] = createSignal<Language>('zh-CN')
  const story = () => stories[language()]
  // Keep the copy and settings for each specimen together when comparing languages.
  const [drafts, setDrafts] = createSignal(stories)
  const draft = () => drafts()[language()]
  const [plain, setPlain] = createSignal(false)
  const measure = () => draft().width + story().unit
  const [pixels, setPixels] = createSignal(0)
  let column!: HTMLElement
  onSettled(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width) setPixels(Math.round(entry.contentRect.width))
    })
    observer.observe(column)
    return () => observer.disconnect()
  })
  function edit(changes: Partial<{ body: string; width: number; leading: number }>) {
    const key = language()
    setDrafts((prev) => ({ ...prev, [key]: { ...prev[key], ...changes } }))
  }
  const paragraphs = createMemo(() => draft().body.split(/\n+/))
  function copyLayout() {
    const content = [
      ['h2', story().title],
      ['p', story().intro],
      ['h3', story().heading],
      ...paragraphs().map((text) => ['p', text]),
      ['p', story().end],
    ]
      .map(([tag, text]) => `  <${tag}>{${JSON.stringify(text)}}</${tag}>`)
      .join('\n')
    void copy(`<article data-ui-prose lang="${story().lang}" style={{ "--ui-measure": "${measure()}", "--ui-leading": "${draft().leading}" }}>
${content}
</article>`)
  }
  return (
    <div class="ty-layout">
      <div class="ty-sheet">
        <article
          class="ty-column"
          ref={column}
          lang={story().lang}
          data-ui-prose
          style={{
            '--ui-measure': measure(),
            '--ui-leading': draft().leading.toString(),
          }}
        >
          {plain() ? null : <Coast />}

          <h2>{story().title}</h2>
          <p>{story().intro}</p>
          <h3>{story().heading}</h3>
          <For each={paragraphs()} keyed={false}>
            {(text) => <p>{text()}</p>}
          </For>
          <p>{story().end}</p>
        </article>
      </div>
      <div class="ty-tools" role="group" aria-label="Reading settings">
        <label>
          Language
          <Select
            value={language()}
            onChange={(e) => {
              const value = e.currentTarget.value
              setLanguage(value === 'en' || value === 'mixed' ? value : 'zh-CN')
            }}
          >
            <option value="zh-CN">中文 · Chinese</option>
            <option value="en">English</option>
            <option value="mixed">中文 + English</option>
          </Select>
        </label>
        <label>
          <span>
            Max line length <span class="ty-value">{measure()}</span>
          </span>
          <Slider
            aria-label="Max line length"
            min={language() === 'en' ? 32 : 16}
            max={language() === 'en' ? 72 : 44}
            value={draft().width}
            aria-valuetext={measure() + ', column width ' + pixels() + ' pixels'}
            onInput={(e) => edit({ width: e.currentTarget.valueAsNumber })}
          />
          <span class="ty-measure" aria-hidden="true">
            <span>{pixels()} px</span>
          </span>
        </label>
        <label>
          <span>
            Line height <span class="ty-value">{draft().leading.toFixed(2)}</span>
          </span>
          <Slider
            aria-label="Line height"
            min={1.35}
            max={2.1}
            step={0.05}
            value={draft().leading}
            onInput={(e) => edit({ leading: e.currentTarget.valueAsNumber })}
          />
        </label>
        <label class="ty-check">
          Text only <Switch checked={plain()} onChange={(e) => setPlain(e.currentTarget.checked)} />
        </label>
        <details>
          <summary>Edit paragraph</summary>
          <Textarea
            lang={story().lang}
            rows={5}
            aria-label="Sample paragraph"
            value={draft().body}
            onInput={(e) => edit({ body: e.currentTarget.value })}
          />
        </details>
        <div class="ty-actions">
          <Button tone="secondary" onClick={copyLayout}>
            <Icon name="copy" size={16} /> Copy JSX
          </Button>
          <Button
            tone="ghost"
            onClick={() => {
              edit(story())
              setPlain(false)
            }}
          >
            Reset
          </Button>
        </div>
        {language() === 'mixed' ? (
          <a class="ds-anchor" href={paths.craft() + '#cr-type'}>
            Compare mixed scripts <Icon name="arrowRight" size={16} />
          </a>
        ) : null}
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
  const [tabular, setTabular] = createSignal(true)
  return (
    <div class="ty-layout">
      <div class="ty-sheet" data-density={density() || undefined}>
        <div class="ty-total">
          <Text tone="muted" variant="body-sm">
            Travel expenses · CNY
          </Text>
          <Text variant="display-sm" numeric={tabular() ? 'tabular' : 'proportional'}>
            {currency().format(total / 100)}
          </Text>
        </div>
        <Table
          rows={fares}
          figures={tabular() ? 'tabular' : 'proportional'}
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
        <label class="ty-check">
          Tabular figures{' '}
          <Switch checked={tabular()} onChange={(e) => setTabular(e.currentTarget.checked)} />
        </label>
        <p>
          Compare the digits in 06:18 and 09:42. Tabular figures give each digit the same width in
          fonts that support them.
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
                  <span class="ty-save">
                    <span>{saved() ? 'Saved' : 'Save'}</span>
                  </span>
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

function RichText() {
  const { copy, Feedback } = createClipboard()
  const [styled, setStyled] = createSignal(true)
  let article!: HTMLElement
  return (
    <div class="ty-layout">
      <div class="ty-sheet ty-rich">
        <article ref={article} lang="zh-CN" data-ui-prose={styled() ? '' : undefined}>
          <h2>东港慢车指南</h2>
          <p>
            从北码头到东港，<strong>Local 03</strong>{' '}
            每天只开一班。清晨出发，赶得上码头的早市。想看海，订票时记得选 <code>12A</code>。
          </p>
          <blockquote>过了第三个隧道，先看左边。晴天能看见白色的灯塔。</blockquote>
          <h3>沿途停靠</h3>
          <div role="region" tabindex="0" aria-label="沿途停靠">
            <table data-ui-keep="">
              <thead>
                <tr>
                  <th scope="col">车站</th>
                  <th scope="col">时间</th>
                  <th scope="col">里程</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>北码头</td>
                  <td>06:18</td>
                  <td>0 km</td>
                </tr>
                <tr>
                  <td>白沙湾</td>
                  <td>07:02</td>
                  <td>21 km</td>
                </tr>
                <tr>
                  <td>东港</td>
                  <td>07:48</td>
                  <td>38 km</td>
                </tr>
              </tbody>
            </table>
          </div>
          <h3>出发前</h3>
          <ol>
            <li>把车票存到手机上。沿途有几段没有信号。</li>
            <li>带一件薄外套，海边的风比站台上大。</li>
          </ol>
          <hr />
          <h3>保存行程</h3>
          <p>
            在行程簿中按 <kbd>/</kbd> 搜索车次，按 <kbd>Enter</kbd>{' '}
            <span data-ui-keep="">保存。</span>
          </p>
          <pre role="region" tabindex="0" aria-label="行程代码">
            <code>{'train = "Local 03"\nseat = "12A"\ndeparture = "06:18"'}</code>
          </pre>
        </article>
      </div>
      <div class="ty-tools">
        <label class="ty-check">
          Prose styles
          <Switch checked={styled()} onChange={(event) => setStyled(event.currentTarget.checked)} />
        </label>
        <p>
          Compare the same HTML with and without <code>data-ui-prose</code>. Use it on a reading
          column or the output of your Markdown renderer.
        </p>
        <div class="ty-actions">
          <Button tone="secondary" onClick={() => copy(article.outerHTML)}>
            <Icon name="copy" size={16} /> Copy HTML
          </Button>
        </div>
        <Feedback />
      </div>
    </div>
  )
}

export function Typography() {
  const location = useLocation()
  const navigate = useNavigate()
  return (
    <div class="ty">
      <Tabs
        label="Typography examples"
        value={typeof location.query.view === 'string' ? location.query.view : 'reading'}
        onValueChange={(view) =>
          navigate(paths.typography() + (view === 'reading' ? '' : '?view=' + view), {
            scroll: false,
          })
        }
        lazy
        items={[
          { value: 'reading', label: 'Reading', panel: Reading },
          { value: 'scale', label: 'Scale', panel: Scale },
          { value: 'rich', label: 'Rich text', panel: RichText },
          { value: 'numbers', label: 'Numbers', panel: Numbers },
          { value: 'alignment', label: 'Alignment', panel: Alignment },
        ]}
      />
    </div>
  )
}
