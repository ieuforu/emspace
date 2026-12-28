import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js'
import type { ComponentName } from './directory'
import { properties } from './props'
import { additions } from './additions'
import { inputs } from './inputs'
import { displays } from './display'
import { feedback } from './feedback'
import { overlays } from './overlays'
import { actions, navigation } from './controls'
import type { Demo, Example } from './spec'
import './catalog.css'

export { catalog } from './directory'

const demos: Record<ComponentName, Demo> = {
  ...actions,
  ...additions,
  ...inputs,
  ...displays,
  ...feedback,
  ...overlays,
  ...navigation,
}

function Settings(def: Demo, current: Example) {
  return (
    <div class="cat-settings" role="group" aria-label="Preview settings">
      <For each={Object.entries(def.controls)}>
        {([key, spec]) => {
          const title = key.replace(/([A-Z])/g, ' $1').toLowerCase()
          const label = title[0].toUpperCase() + title.slice(1)
          return (
            <label class="cat-setting">
              {label}
              {typeof spec === 'boolean' ? (
                <input
                  type="checkbox"
                  role="switch"
                  checked={!!current.read()[key]}
                  onChange={(event) => current.set(key, event.currentTarget.checked)}
                />
              ) : 'start' in spec ? (
                <>
                  <input
                    type="range"
                    min={spec.min}
                    max={spec.max}
                    value={Number(current.read()[key])}
                    onInput={(event) => current.set(key, event.currentTarget.valueAsNumber)}
                  />
                  <span class="cat-value">{current.read()[key]}</span>
                </>
              ) : (
                <span class="cat-picker">
                  <select
                    value={String(current.read()[key])}
                    onChange={(event) => current.set(key, event.currentTarget.value)}
                  >
                    <For each={spec}>{(item) => <option value={item}>{item}</option>}</For>
                  </select>
                  <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </span>
              )}
            </label>
          )
        }}
      </For>
    </div>
  )
}

function Code(props: { source: string }) {
  const [feedback, setFeedback] = createSignal<{ source: string; message: string }>()
  const status = () => {
    const result = feedback()
    return result?.source === props.source ? result.message : 'Copy'
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  let code: HTMLElement | undefined
  onCleanup(() => clearTimeout(timer))
  async function copy() {
    const source = props.source
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(source)
      setFeedback({ source, message: 'Copied' })
    } catch {
      const selection = window.getSelection()
      if (selection && code) {
        selection.selectAllChildren(code)
        setFeedback({ source, message: 'Selected' })
      } else setFeedback({ source, message: 'Select code to copy' })
    }
    timer = setTimeout(() => setFeedback(undefined), 2200)
  }
  // Tokenize text only. The preview source is never injected as HTML.
  const tokens = createMemo(() =>
    props.source.split(
      /("[^"\n]*"|'[^'\n]*'|\b(?:import|from|export|function|return|const|false|true)\b|<\/?[A-Z]\w*)/g,
    ),
  )
  return (
    <div class="cat-code">
      <div class="cat-bar">
        <span>Example.tsx</span>
        <button type="button" class="cat-action" onClick={copy} aria-live="polite">
          <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
            {status() === 'Copied' ? (
              <path d="m4 10 4 4 8-8" />
            ) : (
              <>
                <rect x="7" y="7" width="10" height="10" rx="2" />
                <path d="M12.5 4V3.5a1 1 0 0 0-1-1h-7a2 2 0 0 0-2 2v7a1 1 0 0 0 1 1H4" />
              </>
            )}
          </svg>
          {status()}
        </button>
      </div>
      <pre tabindex="0" aria-label="Example code">
        <code
          ref={(node) => {
            code = node
          }}
        >
          <For each={tokens()} keyed={false}>
            {(token, index) => (
              <span
                class={
                  index % 2 === 0
                    ? undefined
                    : token().startsWith('<')
                      ? 'cat-tag'
                      : /^['"]/.test(token())
                        ? 'cat-str'
                        : 'cat-key'
                }
              >
                {token()}
              </span>
            )}
          </For>
        </code>
      </pre>
    </div>
  )
}

function mount(name: ComponentName) {
  const def = demos[name]
  const [version, update] = createSignal(0)
  return (
    <div class="cat-specimen">
      <For each={[version()]}>
        {() => {
          const current = def.create()
          return (
            <>
              <div class="cat-live">
                <div class="cat-bar">
                  <span>Preview</span>
                  <button type="button" class="cat-action" onClick={() => update((n) => n + 1)}>
                    <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M4 8a6.3 6.3 0 1 1 .5 5.5M3.8 3.5V8h4.5" />
                    </svg>
                    Reset
                  </button>
                </div>
                <div class="cat-stage">{current.view}</div>
                {Settings(def, current)}
              </div>
              <Code source={current.code()} />
            </>
          )
        }}
      </For>
      <div class="cat-notes">
        <h2>Usage</h2>
        <p>{def.usage}</p>
        <Show when={def.keyboard}>
          <h2>Keyboard</h2>
          <p>{def.keyboard}</p>
        </Show>
      </div>
      <div class="cat-reference">
        <h2>Key props</h2>
        <table aria-label={name + ' properties'}>
          <thead>
            <tr>
              <th scope="col">Prop</th>
              <th scope="col">Type</th>
              <th scope="col">Default</th>
            </tr>
          </thead>
          <tbody>
            <For each={properties[name]}>
              {(row) => (
                <tr>
                  <th scope="row">
                    <code>{row[0]}</code>
                  </th>
                  <td>
                    <code>{row[1]}</code>
                  </td>
                  <td>{row[2] ?? '—'}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function Specimen(props: { name: string }) {
  return (
    <Show when={Object.hasOwn(demos, props.name) && (props.name as ComponentName)} keyed>
      {(name) => mount(name)}
    </Show>
  )
}
