import { createMemo, createSignal, For, Show } from 'solid-js'
import {
  breakpointQuery,
  breakpoints,
  cssTokens,
  densityScale,
  Icon,
  Input,
  typeScale,
  type Breakpoint,
} from 'emspace'

const groups = {
  color: 'Color',
  space: 'Spacing',
  radius: 'Radius',
  shadow: 'Elevation',
  motion: 'Motion',
  type: 'Typography',
  density: 'Density',
  breakpoint: 'Breakpoints',
}

// Keep examples here, but always get the values and copyable names from the public API.
type Token = {
  [Group in keyof typeof cssTokens]: `${Group}.${keyof (typeof cssTokens)[Group] & string}`
}[keyof typeof cssTokens]
const examples: Record<Token, string> = {
  'color.page': 'Page background and Table headers',
  'color.surface': 'Neutral Badge and disabled Input',
  'color.raised': 'Switch thumb and Tooltip text',
  'color.panel': 'Card, Dialog and Input surfaces',
  'color.scrim': 'Dialog and Drawer backdrop',
  'color.line': 'Table dividers',
  'color.stroke': 'Input, Select and secondary Button borders',
  'color.edge': 'Switch track and Checkbox border',
  'color.text': 'Text and Input values',
  'color.muted': 'Secondary Text and Input placeholders',
  'color.disabled': 'Disabled Button and Field labels',
  'color.accent': 'Primary Button and active Tabs',
  'color.hover': 'Primary Button hover',
  'color.active': 'Primary Button press',
  'color.onAccent': 'Text on a primary Button',
  'color.tint': 'Selected Menu items and Badge backgrounds',
  'color.success': 'Success Alert and Badge text',
  'color.successTint': 'Success Alert and Badge background',
  'color.info': 'Info Alert and Badge text',
  'color.infoTint': 'Info Alert and Badge background',
  'color.warning': 'Warning Alert and Badge text',
  'color.warningTint': 'Warning Alert and Badge background',
  'color.dangerTint': 'Danger Alert and Badge background',
  'color.danger': 'Field errors, Alert and Badge text',
  'space.hair': 'Badge and Switch padding',
  'space.xs': 'Menu padding and Badge icon gap',
  'space.field': 'Form field spacing',
  'space.xxl': 'Wide panel padding',
  'space.block': 'Content block spacing',
  'space.section': 'Section spacing',
  'space.chapter': 'Chapter spacing',
  'space.page': 'Page margin',
  'space.spread': 'Wide layout gutter',
  'space.canvas': 'Canvas margin',
  'space.control': 'Button and Table padding by density',
  'space.fieldInset': 'Input, Select, Combobox and Menu insets',
  'space.icon': 'Button icon gap',
  'space.sm': 'Checkbox label gap',
  'space.md': 'Alert and narrow Card padding',
  'space.lg': 'Card and Popover padding',
  'space.xl': 'Dialog padding',
  'radius.xs': 'Badge corners',
  'radius.sm': 'Menu item corners',
  'radius.md': 'Menu and Alert corners',
  'radius.lg': 'Raised Card and Dialog corners',
  'radius.xl': 'Large panel corners',
  'radius.full': 'Switch and Avatar rounding',
  'shadow.thumb': 'Switch thumb',
  'shadow.well': 'Input and Select inset',
  'shadow.rest': 'Card and Button at rest',
  'shadow.bevel': 'Button edge highlight',
  'shadow.floating': 'Menu and Popover elevation',
  'shadow.modal': 'Dialog and Drawer elevation',
  'motion.shift': 'Toast entrance offset',
  'motion.standard': 'Accordion expansion easing',
  'motion.exit': 'Popover and Toast exit easing',
  'motion.ease': 'Popover and Toast entrance easing',
  'motion.tooltip': 'Tooltip duration',
  'motion.menu': 'Menu duration',
  'motion.dialog': 'Dialog duration',
  'motion.drawer': 'Drawer duration',
  'motion.press': 'Button press duration',
  'motion.scale': 'Button press scale',
  'motion.feedback': 'Button color transition',
  'motion.move': 'Tabs indicator movement',
  'motion.spring': 'Button release easing',
}

const entries = [
  ...Object.entries(cssTokens).flatMap(([group, values]) =>
    Object.entries(values).map(([name, css]) => {
      const id = (group + '.' + name) as Token
      return { group, id, css, js: 'cssTokens.' + id, usage: examples[id] }
    }),
  ),
  ...Object.entries(typeScale).map(([name, metric]) => ({
    group: 'type',
    id: 'type.' + name,
    css: `font-size: ${metric.size / 16}rem; line-height: ${metric.lineHeight / 16}rem; font-weight: ${metric.weight}; letter-spacing: ${metric.tracking}em;`,
    js: `typeScale['${name}']`,
    usage: `Text variant="${name}" · Latin`,
  })),
  ...Object.keys(densityScale).map((name) => ({
    group: 'density',
    id: 'density.' + name,
    css: `[data-density="${name}"]`,
    js: 'densityScale.' + name,
    usage: 'Control and Table sizing',
  })),
  ...Object.keys(breakpoints).map((name) => ({
    group: 'breakpoint',
    id: 'breakpoint.' + name,
    css: '@media ' + breakpointQuery(name as Breakpoint),
    js: `breakpointQuery('${name}')`,
    usage: 'Minimum viewport width',
  })),
]

export function TokenIndex(props: { copy: (value: string) => void; exportTokens: () => void }) {
  const [query, setQuery] = createSignal('')
  const [group, setGroup] = createSignal('all')
  const searching = () => query().trim() !== '' || group() !== 'all'
  const matches = createMemo(() => {
    const terms = query().toLowerCase().trim().split(/\s+/)
    return entries.filter(({ id, css, js, usage, group: key }) => {
      if (group() !== 'all' && group() !== key) return false
      const text = [id, css, js, usage, groups[key as keyof typeof groups]].join(' ').toLowerCase()
      return terms.every((term) => text.includes(term))
    })
  })
  let input!: HTMLInputElement
  function clear() {
    setQuery('')
    setGroup('all')
    input.focus()
  }
  return (
    <section id="token-index" aria-label="Token index">
      <div class="fd-tools fd-index-bar">
        <Input
          ref={input}
          type="search"
          aria-label="Search tokens"
          placeholder="Find a token or component"
          value={query()}
          onInput={(e) => setQuery(e.currentTarget.value)}
        />
        <select
          data-picker=""
          aria-label="Token group"
          value={group()}
          onChange={(e) => setGroup(e.currentTarget.value)}
        >
          <option value="all">All groups</option>
          <For each={Object.entries(groups)}>
            {([key, label]) => <option value={key}>{label}</option>}
          </For>
        </select>
        <button type="button" class="ds-button" onClick={() => props.exportTokens()}>
          Export tokens <Icon name="download" size={15} />
        </button>
      </div>
      <Show when={searching()}>
        <div class="fd-line fd-count">
          <span role="status">
            {matches().length
              ? matches().length + (matches().length === 1 ? ' match' : ' matches')
              : 'No matching tokens'}
          </span>
          <button type="button" class="ds-text-button" onClick={clear}>
            Clear filters
          </button>
        </div>
        <div class="fd-results">
          <For each={matches()}>
            {(item) => (
              <div class="fd-result">
                <div>
                  <strong>{item.id}</strong>
                  <span>{item.usage}</span>
                </div>
                <code>{item.css}</code>
                <div class="fd-copy">
                  <button
                    type="button"
                    aria-label={'Copy CSS for ' + item.id}
                    title={item.css}
                    onClick={() => props.copy(item.css)}
                  >
                    CSS
                  </button>
                  <button
                    type="button"
                    aria-label={'Copy JS for ' + item.id}
                    title={item.js}
                    onClick={() => props.copy(item.js)}
                  >
                    JS
                  </button>
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </section>
  )
}
