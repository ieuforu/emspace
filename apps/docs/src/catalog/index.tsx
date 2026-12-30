import type { JSX } from '@solidjs/web'
import { createMemo, createSignal, createUniqueId, For, onCleanup, Show, flush } from 'solid-js'
import { Icon } from 'emspace'
import type { ComponentName } from './directory'
import { properties } from './props'
import { demos } from './demos'
import type { Demo, Example } from './spec'
import './catalog.css'

export { catalog } from './directory'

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
                    data-picker=""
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

function ExamplePanel(props: {
  source: string
  reset: () => void
  settings: JSX.Element
  children: JSX.Element
}) {
  const id = createUniqueId()
  const [open, setOpen] = createSignal(false)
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
      if (selection && code?.isConnected) {
        if (!open()) {
          setOpen(true)
          flush()
        }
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
    <div class="cat-live">
      <div class="cat-stage">{props.children}</div>
      <div class="cat-toolbar">
        {props.settings}
        <div class="cat-actions">
          <button
            type="button"
            class="cat-action"
            aria-label="Reset"
            title="Reset preview"
            onClick={() => props.reset()}
          >
            <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 8a6.3 6.3 0 1 1 .5 5.5M3.8 3.5V8h4.5" />
            </svg>
          </button>
          <button
            type="button"
            class="cat-action"
            aria-label="Copy code"
            title="Copy code"
            onClick={copy}
          >
            <Icon name={status() === 'Copied' ? 'check' : 'copy'} size={16} />
            <span class="cat-copy-status" role="status">
              {status() === 'Copy' ? '' : status()}
            </span>
          </button>
          <button
            type="button"
            class="cat-action"
            aria-controls={id}
            aria-expanded={open() ? 'true' : 'false'}
            onClick={() => setOpen((v) => !v)}
          >
            Code <Icon name="chevronDown" size={14} />
          </button>
        </div>
      </div>
      <pre class="cat-code" id={id} hidden={!open()} tabindex="0" aria-label="Example code">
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
            <ExamplePanel
              settings={Settings(def, current)}
              reset={() => update((n) => n + 1)}
              source={current.code()}
            >
              {current.view}
            </ExamplePanel>
          )
        }}
      </For>
      <div class="cat-notes">
        <h2>Usage</h2>
        <p>{def.usage}</p>
        <Show when={def.keyboard}>
          <h2>Keyboard</h2>
          <p>
            <For
              keyed={false}
              each={def.keyboard?.split(
                /\b(Enter|Space|Tab|Shift|Escape|Backspace|Delete|Home|End|ArrowDown|ArrowUp)\b/,
              )}
            >
              {(part, i) => (i % 2 ? <kbd>{part()}</kbd> : <>{part()}</>)}
            </For>
          </p>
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
