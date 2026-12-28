import { createSignal, For } from 'solid-js'
import { paths } from '../router'
import { createClipboard, useStudio } from '../studio/theme'
import {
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
  motionScale,
  type TypeRole,
} from 'emspace'
import './foundations.css'

const roles = Object.keys(typeScale).reverse() as TypeRole[]
const pairs = Object.entries(colorRoles)
const example = '山海之间  Aa 123'
const formats = ['StyleX', 'CSS variable', 'CSS value']

function Comparison() {
  const [subscribed, setSubscribed] = createSignal(true)
  const [saved, setSaved] = createSignal(true)
  return (
    <section aria-label="Compare color schemes" class="fd-compare">
      <For each={['light', 'dark']}>
        {(scheme) => (
          <div class="fd-swatch" data-scheme={scheme}>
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
    if (language() !== 'en' && (role === 'hero' || role === 'display' || role === 'display-sm'))
      return typeScale[role].size * readingScale.cjk.displayLeading
    return typeScale[role].lineHeight
  }
  const [size, setSize] = createSignal(20)
  let palette!: HTMLDivElement
  function exportTokens() {
    const colors = Object.fromEntries(
      pairs.map(([name], i) => [
        name,
        getComputedStyle(palette.children[i].firstElementChild!).backgroundColor,
      ]),
    )
    const data = JSON.stringify(
      {
        theme: theme(),
        colors,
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
    link.download = 'solid-' + theme().scheme + '-' + theme().accent + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <div class="fd">
      <Comparison />
      <section>
        <div class="fd-heading">
          <h2>Color</h2>
          <div class="fd-tools">
            <label>
              Copy as{' '}
              <select value={format()} onChange={(e) => setFormat(e.currentTarget.value)}>
                <For each={formats}>{(name) => <option value={name}>{name}</option>}</For>
              </select>
            </label>
            <button type="button" class="ds-button" onClick={exportTokens}>
              Export tokens <Icon name="arrowRight" size={15} />
            </button>
          </div>
        </div>
        <div class="fd-palette" ref={palette}>
          <For each={pairs}>
            {([name, variable]) => (
              <button
                type="button"
                class="fd-chip"
                aria-label={'Copy color.' + name}
                onClick={(e) =>
                  copy(
                    format() === 'StyleX'
                      ? 'color.' + name
                      : format() === 'CSS variable'
                        ? 'var(' + variable + ')'
                        : getComputedStyle(e.currentTarget.firstElementChild!).backgroundColor,
                  )
                }
              >
                <span style={{ 'background-color': 'var(' + variable + ')' }} />
                <strong>{name}</strong>
                <code>{variable}</code>
              </button>
            )}
          </For>
        </div>
      </section>
      <section>
        <div class="fd-heading">
          <h2>Typography</h2>
          <a class="ds-anchor" href={paths.typography()}>
            Try reading layouts <Icon name="arrowRight" size={15} />
          </a>
          <Input
            aria-label="Type specimen"
            placeholder={example}
            value={sample()}
            maxlength={80}
            onInput={(e) => setSample(e.currentTarget.value)}
          />
        </div>
        <p class="fd-legend">Size / line height at a 16px root · Weight · Letter spacing</p>
        <div class="fd-scale">
          <For each={roles}>
            {(role) => (
              <div class="fd-type">
                <code>{role}</code>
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
                  <Text size="sm">Draft</Text>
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
          <span>CSS pixels at a 16 px root</span>
        </div>
        <div class="fd-space">
          <For each={spaceScale}>
            {(px) => (
              <div>
                <span style={{ height: px + 'px' }} />
                <code>{px}</code>
              </div>
            )}
          </For>
        </div>
      </section>
      <section>
        <div class="fd-heading">
          <h2>Radius</h2>
        </div>
        <div class="fd-radius">
          <For each={radiusScale}>
            {(px) => (
              <div>
                <span style={{ 'border-radius': px + 'px' }} />
                <code>{px === 999 ? 'Full' : px + ' px'}</code>
              </div>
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
