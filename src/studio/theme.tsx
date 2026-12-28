import { createContext, createSignal, For, onCleanup, useContext, type ParentProps } from 'solid-js'
import { createToaster, Toast } from '../ui/Toast'
import { Dialog } from '../ui/Dialog'
import { Icon } from '../ui/Icon'
import { Textarea } from '../ui/Textarea'
import type { ThemeOptions } from '../ui/tokens'

const dimensions = {
  accent: ['ink', 'blue', 'jade', 'ember'],
  font: ['sans', 'serif', 'mono'],
  density: ['compact', 'default', 'comfortable'],
  radius: ['sharp', 'default', 'round'],
  material: ['flat', 'subtle', 'tactile', 'translucent'],
} as const

const labels = {
  accent: 'Accent',
  font: 'Typeface',
  density: 'Density',
  radius: 'Corners',
  material: 'Material',
}
type Dimension = keyof typeof dimensions
type Config = Required<ThemeOptions>
const defaults: Config = {
  scheme: 'light',
  accent: 'ink',
  density: 'default',
  material: 'subtle',
  radius: 'default',
  font: 'sans',
}
const key = 'solid-ui:studio:1'
const keys = Object.keys(dimensions) as Dimension[]

function loadConfig(): Config {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}')
    const result = { ...defaults }
    if (saved.scheme === 'dark') result.scheme = 'dark'
    for (const name of keys) {
      const match = dimensions[name].find((value) => value === saved[name])
      if (match) Object.assign(result, { [name]: match })
    }
    return result
  } catch {
    return defaults
  }
}

export function createStudio() {
  const [theme, setTheme] = createSignal<Config>(loadConfig())
  // During a polarity change, interpolating both ink and paper passes
  // through gray on gray. Suppress paint transitions for the first frame.
  const [swapping, setSwapping] = createSignal(false)
  let frame = 0
  onCleanup(() => {
    if (frame) cancelAnimationFrame(frame)
  })
  function update(patch: ThemeOptions) {
    if (patch.scheme && patch.scheme !== theme().scheme) {
      setSwapping(true)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          setSwapping(false)
        })
      })
    }
    setTheme((prev) => {
      const next = { ...prev, ...patch }
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        /* Session only in private mode. */
      }
      return next
    })
  }
  return { theme, update, swapping }
}
export const Studio = createContext<ReturnType<typeof createStudio>>()
export function useStudio() {
  const state = useContext(Studio)
  if (!state) throw new Error('Studio provider is missing')
  return state
}

export function Preview(props: ParentProps) {
  const { theme } = useStudio()
  return (
    <div
      class="ds-preview"
      data-font={theme().font}
      data-accent={theme().accent}
      data-material={theme().material}
      data-density={theme().density}
      data-radius={theme().radius}
    >
      {props.children}
    </div>
  )
}

export function Swatches() {
  const { theme, update } = useStudio()
  return (
    <div class="ds-accents" role="group" aria-label="Accent">
      <For each={dimensions.accent}>
        {(value) => (
          <button
            type="button"
            class="ds-color"
            data-pigment={value}
            aria-label={'Use ' + value}
            aria-pressed={theme().accent === value ? 'true' : 'false'}
            title={value}
            onClick={() => update({ accent: value })}
          >
            <span />
          </button>
        )}
      </For>
    </div>
  )
}

export function createClipboard() {
  const toaster = createToaster()
  const [manual, setManual] = createSignal('')
  function Feedback() {
    return (
      <>
        <Toast toaster={toaster} />
        <Dialog open={!!manual()} title="Copy manually" onClose={() => setManual('')}>
          <Textarea
            aria-label="Text to copy"
            readonly
            autofocus
            onFocus={(event) => event.currentTarget.select()}
            value={manual()}
            rows={Math.min(11, manual().split('\n').length + 1)}
          />
        </Dialog>
      </>
    )
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      toaster.show('Copied to clipboard', 2000)
    } catch {
      setManual(value)
    }
  }
  return { Feedback, copy }
}

export function Customize() {
  const { theme, update } = useStudio()
  const { Feedback, copy } = createClipboard()
  const [open, setOpen] = createSignal(false)
  const snippet = () =>
    '<div\n' +
    (['scheme', ...keys] as const)
      .map((name) => '  data-' + name + '="' + theme()[name] + '"')
      .join('\n') +
    '\n>\n  {props.children}\n</div>'
  return (
    <div class="ds-controls">
      <div class="ds-inline">
        <Swatches />
        <button
          type="button"
          class="ds-button"
          aria-expanded={open() ? 'true' : 'false'}
          onClick={() => setOpen(!open())}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            stroke="currentColor"
            fill="none"
            stroke-width="1.5"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M2 6h3m5 0h8M2 14h8m5 0h3" />
            <circle cx="7.5" cy="6" r="2.25" />
            <circle cx="12.5" cy="14" r="2.25" />
          </svg>
          Customize
        </button>
      </div>
      {open() ? (
        <section class="ds-inspector" aria-label="Preview theme">
          <div class="ds-settings">
            <For each={keys.filter((key) => key !== 'accent')}>
              {(name) => (
                <label>
                  {labels[name]}
                  <select
                    value={theme()[name]}
                    onChange={(e) => update({ [name]: e.currentTarget.value })}
                  >
                    <For each={dimensions[name]}>
                      {(v) => <option value={v}>{v[0].toUpperCase() + v.slice(1)}</option>}
                    </For>
                  </select>
                </label>
              )}
            </For>
          </div>
          <div class="ds-inline">
            <button
              type="button"
              class="ds-text-button"
              aria-label="Reset theme"
              onClick={() => update({ ...defaults, scheme: theme().scheme })}
            >
              Reset
            </button>
            <button type="button" class="ds-button" onClick={() => copy(snippet())}>
              <Icon name="copy" size={15} />
              Copy theme
            </button>
          </div>
        </section>
      ) : null}
      <Feedback />
    </div>
  )
}
