import { createEffect, createSignal, For, onSettled } from 'solid-js'
import { paths } from '../router'
import { createClipboard, useStudio } from '../studio/theme'
import {
  breakpoints,
  breakpointQuery,
  createBreakpoint,
  type Breakpoint,
  Button,
  Icon,
  Input,
  Switch,
  Text,
  iconNames,
  typeScale,
  readingScale,
  spaceScale,
  radiusScale,
  densityScale,
  colorRoles,
  cssTokens,
  motionScale,
  type TypeRole,
} from 'emspace'
import './foundations.css'

const widths = Object.keys(breakpoints) as Breakpoint[]
const roles = Object.keys(typeScale).reverse() as TypeRole[]
const pairs = Object.entries(colorRoles)
const example = '山海之间  Aa 123'
const formats = ['CSS variable', 'Light value', 'Dark value', 'JS reference']
const radii = Object.entries(cssTokens.radius)
const spacing = Object.entries(cssTokens.space).filter(([, value]) => value.endsWith('rem'))
const schemes = ['light', 'dark'] as const

// Read actual painted values. Custom properties can still contain light-dark()
// and var() expressions even after getComputedStyle resolves their dependencies.
function readPalette(palette: HTMLElement, scheme: (typeof schemes)[number]) {
  const swatches = palette.querySelectorAll('[data-theme="' + scheme + '"]')
  return Object.fromEntries(
    pairs.map(([name], i) => [name, getComputedStyle(swatches[i]).backgroundColor]),
  )
}

function readSurfaces(root: HTMLElement, scheme: (typeof schemes)[number]) {
  const probe = document.createElement('div')
  probe.hidden = true
  probe.dataset.theme = scheme
  const { panel, stroke, scrim } = cssTokens.color
  Object.assign(probe.style, { backgroundColor: panel, borderColor: stroke, color: scrim })
  root.append(probe)
  try {
    const style = getComputedStyle(probe)
    return { panel: style.backgroundColor, stroke: style.borderTopColor, scrim: style.color }
  } finally {
    probe.remove()
  }
}

function Comparison() {
  const [subscribed, setSubscribed] = createSignal(true)
  const [saved, setSaved] = createSignal(true)
  return (
    <section aria-label="Compare color schemes" class="fd-compare">
      <For each={schemes}>
        {(scheme) => (
          <div class="fd-swatch" data-theme={scheme}>
            <div class="fd-brow">
              <Icon name={scheme === 'light' ? 'sun' : 'moon'} size={16} />
              {scheme}
            </div>
            <div class="fd-report" role="group" aria-label={scheme + ' preview'}>
              <div class="fd-line">
                <Text variant="heading-sm">Weekly summary</Text>
                <Switch
                  aria-label={scheme + ' weekly summary'}
                  checked={subscribed()}
                  onChange={(e) => setSubscribed(e.currentTarget.checked)}
                />
              </div>
              <Text tone="muted" variant="body-sm">
                {subscribed() ? 'Mondays at 9:00 AM' : 'Delivery paused'}
              </Text>
              <div class="fd-line">
                <span class="fd-status">{subscribed() === saved() ? 'Saved' : 'Unsaved'}</span>
                <Button
                  aria-label={'Save ' + scheme + ' preview'}
                  onClick={() => setSaved(subscribed())}
                >
                  <Icon name="check" size={15} />
                  Save
                </Button>
              </div>
            </div>
          </div>
        )}
      </For>
    </section>
  )
}

export function Foundations() {
  const { theme, update } = useStudio()
  function applyDensity(density: string) {
    if (density === 'compact' || density === 'default' || density === 'comfortable')
      update({ density })
  }
  const { copy, Feedback } = createClipboard()
  const [format, setFormat] = createSignal(formats[0])
  const [sample, setSample] = createSignal('')
  function language() {
    const text = sample() || example
    if (/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)) return 'ja'
    if (/\p{Script=Hangul}/u.test(text)) return 'ko'
    return /\p{Script=Han}/u.test(text) ? 'zh-CN' : 'en'
  }
  function lineHeight(role: TypeRole) {
    if (language() !== 'en' && typeScale[role].size >= typeScale.title.size)
      return typeScale[role].size * readingScale.cjk.displayLeading
    return typeScale[role].lineHeight
  }
  const [size, setSize] = createSignal(20)
  let palette!: HTMLDivElement
  const [paletteValues, setPaletteValues] = createSignal<Record<string, string>>({})
  createEffect(
    () => [format(), theme().accent] as const,
    ([mode]) => {
      if (mode === 'Light value' || mode === 'Dark value')
        setPaletteValues(readPalette(palette, mode === 'Light value' ? 'light' : 'dark'))
    },
  )
  let radiusGrid!: HTMLDivElement
  const [radiusValues, setRadiusValues] = createSignal<Record<string, string>>({})
  function readRadius() {
    return Object.fromEntries(
      radii.map(([role], index) => [
        role,
        getComputedStyle(radiusGrid.children[index].firstElementChild!).borderTopLeftRadius,
      ]),
    )
  }
  createEffect(
    () => theme().radius,
    () => {
      const measure = () => setRadiusValues(readRadius())
      measure()
      const observer = new ResizeObserver(measure)
      observer.observe(radiusGrid)
      return () => observer.disconnect()
    },
  )
  const thresholds = widths.map((name) => ({ name, matches: createBreakpoint(name) }))
  const active = () => thresholds.findLast((item) => item.matches())?.name
  onSettled(() => {
    if (location.hash === '#breakpoints') {
      document.getElementById('breakpoints')?.scrollIntoView({ block: 'center' })
    } else if (location.hash === '#type-scale') {
      document.getElementById('type-scale')?.scrollIntoView()
    }
  })

  function exportTokens() {
    const light = readPalette(palette, 'light')
    const dark = readPalette(palette, 'dark')
    const style = getComputedStyle(palette)
    const durationMs = Object.fromEntries(
      Object.keys(motionScale).map((name) => {
        const css = style.getPropertyValue('--ui-' + name).trim()
        return [name, parseFloat(css) * (css.endsWith('ms') ? 1 : 1000)]
      }),
    )
    const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const densityPx = Object.fromEntries(
      Object.entries(densityScale[theme().density]).map(([key, size]) => [
        key,
        (size * rootSize) / 16,
      ]),
    )
    const data = JSON.stringify(
      {
        theme: theme(),
        colors: theme().scheme === 'light' ? light : dark,
        palettes: { light, dark },
        surfaces: { light: readSurfaces(palette, 'light'), dark: readSurfaces(palette, 'dark') },
        resolved: {
          radius: readRadius(),
          durationMs,
          densityPx,
        },
        cssTokens,
        breakpoints,
        colorRoles,
        typeScale,
        readingScale,
        spaceScale,
        radiusScale,
        densityScale,
        motionScale,
      },
      null,
      2,
    )
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
    link.download = 'emspace-' + theme().scheme + '-' + theme().accent + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <div class="fd">
      <Comparison />
      <section>
        <div class="fd-heading">
          <div class="fd-line">
            <h2>Color</h2>
            <span class="fd-pair-key">
              {format() === 'Light value'
                ? 'Light'
                : format() === 'Dark value'
                  ? 'Dark'
                  : 'Light / Dark'}
            </span>
          </div>
          <div class="fd-tools">
            <label>
              Copy as{' '}
              <select
                data-picker=""
                value={format()}
                onChange={(e) => setFormat(e.currentTarget.value)}
              >
                <For each={formats}>{(name) => <option value={name}>{name}</option>}</For>
              </select>
            </label>
            <button type="button" class="ds-button" onClick={exportTokens}>
              Export tokens <Icon name="arrowRight" size={15} />
            </button>
          </div>
        </div>
        <div class="fd-palette" ref={palette} data-format={format()}>
          <For each={pairs}>
            {([name, variable]) => {
              const css = 'var(' + variable + ')'
              function value() {
                if (format() === 'JS reference') return 'cssTokens.color.' + name
                if (format() === 'CSS variable') return css
                return paletteValues()[name]
              }
              return (
                <button
                  type="button"
                  class="fd-chip"
                  aria-label={'Copy color.' + name}
                  onClick={() => copy(value())}
                >
                  <span class="fd-pair" aria-hidden="true">
                    <For each={schemes}>
                      {(scheme) => <span data-theme={scheme} style={{ 'background-color': css }} />}
                    </For>
                  </span>
                  <strong>
                    {name}
                    <Icon name="copy" size={14} />
                  </strong>
                  <code>{value()}</code>
                </button>
              )
            }}
          </For>
        </div>
      </section>
      <section id="type-scale">
        <div class="fd-heading">
          <h2>Typography</h2>
          <a class="ds-anchor" href={paths.typography() + '?view=scale'}>
            Try the scale <Icon name="arrowRight" size={15} />
          </a>
          <Input
            aria-label="Type specimen"
            placeholder={example}
            value={sample()}
            maxlength={80}
            onInput={(e) => setSample(e.currentTarget.value)}
          />
        </div>
        <p class="fd-legend">
          Size / line height at a 16px root · Weight · Letter spacing. Select a role to copy JSX.
        </p>
        <div class="fd-scale">
          <For each={roles}>
            {(role) => (
              <div class="fd-type">
                <button
                  class="fd-copy-type"
                  aria-label={'Copy ' + role + ' JSX'}
                  onClick={() =>
                    copy(
                      `<Text lang="${language()}" variant="${role}">{${JSON.stringify(sample() || example)}}</Text>`,
                    )
                  }
                >
                  <code>{role}</code>
                </button>
                <div>
                  <Text lang={language()} variant={role}>
                    {sample() || example}
                  </Text>
                </div>
                <code>
                  {typeScale[role].size} / {lineHeight(role)} px
                </code>
                <code>{typeScale[role].weight}</code>
                <code>{language() !== 'en' ? 'normal' : typeScale[role].tracking + ' em'}</code>
              </div>
            )}
          </For>
        </div>
      </section>
      <section>
        <div class="fd-heading">
          <h2>Density</h2>
          <span>Control height · Row height · Inline padding</span>
        </div>
        <div class="fd-density">
          <For each={Object.entries(densityScale)}>
            {([name, values]) => (
              <div data-density={name}>
                <div class="fd-line">
                  <strong>{name}</strong>
                  <code>
                    {values.height} · {values.row} · {values.padding} px
                  </code>
                </div>
                <div class="fd-line fd-demo-row">
                  <span>Draft</span>
                  <Button
                    aria-pressed={theme().density === name ? 'true' : 'false'}
                    tone={theme().density === name ? 'primary' : 'secondary'}
                    onClick={() => applyDensity(name)}
                  >
                    {theme().density === name ? 'In use' : 'Apply'}
                  </Button>
                </div>
              </div>
            )}
          </For>
        </div>
      </section>
      <section>
        <div class="fd-heading">
          <h2>Spacing</h2>
          <span>Pixels at a 16px root · Select to copy rem</span>
        </div>
        <div class="fd-space">
          <For each={spacing}>
            {([name, value]) => (
              <button
                type="button"
                aria-label={'Copy spacing ' + name + ' · ' + value}
                title={name + ' · ' + value}
                onClick={() => copy(value)}
              >
                <span style={{ height: value }} />
                <code>{parseFloat(value) * 16}</code>
              </button>
            )}
          </For>
        </div>
      </section>
      <section id="breakpoints" aria-labelledby="fd-breakpoints">
        <div class="fd-heading">
          <h2 id="fd-breakpoints">Breakpoints</h2>
          <span>Current viewport · {active() ?? 'base'}</span>
        </div>
        <div class="fd-breakpoints">
          <For each={widths}>
            {(name) => (
              <button
                type="button"
                aria-label={'Copy ' + name + ' media query'}
                aria-current={active() === name ? 'true' : undefined}
                title={breakpointQuery(name)}
                onClick={() => copy('@media ' + breakpointQuery(name))}
              >
                <span>{name}</span>
                <span aria-hidden="true">
                  <i style={{ width: (breakpoints[name] / breakpoints['2xl']) * 100 + '%' }} />
                </span>
                <span>{breakpoints[name]} px</span>
                <Icon name="copy" size={14} />
              </button>
            )}
          </For>
        </div>
        <p class="fd-break-hint">
          Start with one column. Select a row to copy its minimum width query, or{' '}
          <a href={paths.craft() + '#cr-responsive'}>resize a card in Craft</a> to try a container
          query.
        </p>
      </section>
      <section>
        <div class="fd-heading">
          <h2>Radius</h2>
          <div class="fd-tools">
            <label>
              Preset
              <select
                data-picker=""
                aria-label="Radius preset"
                value={theme().radius}
                onChange={(e) => {
                  const radius = e.currentTarget.value
                  if (radius === 'sharp' || radius === 'round' || radius === 'default')
                    update({ radius })
                }}
              >
                <option value="sharp">Sharp</option>
                <option value="default">Default</option>
                <option value="round">Round</option>
              </select>
            </label>
          </div>
        </div>
        <div class="fd-radius" ref={radiusGrid}>
          <For each={radii}>
            {([role, value]) => (
              <button
                type="button"
                aria-label={'Copy radius.' + role}
                title={value}
                onClick={() => copy(value)}
              >
                <span style={{ 'border-radius': value }} />
                <code>
                  {role} · {radiusValues()[role]}
                </code>
              </button>
            )}
          </For>
        </div>
      </section>
      <section>
        <div class="fd-heading">
          <h2>Elevation</h2>
          <span>{theme().material}</span>
        </div>
        <div class="fd-depth">
          <For each={['rest', 'floating', 'modal']}>
            {(level) => (
              <div style={{ 'box-shadow': 'var(--ui-shadow-' + level + ')' }}>{level}</div>
            )}
          </For>
        </div>
      </section>
      <section>
        <div class="fd-heading">
          <h2>Icons</h2>
          <div class="fd-tools">
            <label>
              Icon size{' '}
              <select
                data-picker=""
                value={String(size())}
                onChange={(e) => setSize(Number(e.currentTarget.value))}
              >
                <For each={[16, 18, 20, 24]}>{(px) => <option value={px}>{px} px</option>}</For>
              </select>
            </label>
          </div>
        </div>
        <div class="fd-icons">
          <For each={iconNames}>
            {(name) => (
              <button
                aria-label={'Copy ' + name + ' icon'}
                type="button"
                onClick={() => copy('<Icon name="' + name + '" size={' + size() + '} />')}
              >
                <Icon name={name} size={size()} />
                {name}
              </button>
            )}
          </For>
        </div>
      </section>
      <Feedback />
    </div>
  )
}
