import {
  createContext,
  createMemo,
  createSignal,
  For,
  onCleanup,
  onSettled,
  useContext,
  type ParentProps,
} from 'solid-js'
import { createToaster, Dialog, Icon, Textarea, Toast, type ThemeOptions } from 'emspace'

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
type Scheme = NonNullable<ThemeOptions['scheme']>
type Preference = Scheme | 'system'
type Config = Omit<Required<ThemeOptions>, 'scheme'> & { scheme: Preference }
const defaults: Config = {
  scheme: 'system',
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
    if (saved.scheme === 'dark' || saved.scheme === 'light') result.scheme = saved.scheme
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
  const media =
    typeof window === 'undefined' ? undefined : window.matchMedia('(prefers-color-scheme: dark)')
  const system = (): Scheme => (media?.matches ? 'dark' : 'light')
  const initial = loadConfig()
  const [config, setConfig] = createSignal(initial)
  const resolve = (value: Preference) => (value === 'system' ? system() : value)
  const [scheme, setScheme] = createSignal(resolve(initial.scheme))
  const theme = createMemo(() => ({ ...config(), scheme: scheme() }))
  // During a polarity change, interpolating both ink and paper passes
  // through gray on gray. Suppress paint transitions for the first frame.
  const [swapping, setSwapping] = createSignal(false)
  let frame = 0
  onCleanup(() => {
    if (frame) cancelAnimationFrame(frame)
  })
  function apply(next: Config) {
    const resolved = resolve(next.scheme)
    if (resolved !== scheme()) {
      setSwapping(true)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setSwapping(false))
      })
    }
    const root = document.documentElement
    if (next.scheme === 'system') root.removeAttribute('data-theme')
    else root.dataset.theme = next.scheme
    setConfig(next)
    setScheme(resolved)
  }

  onSettled(() => {
    const syncSystem = () => {
      if (config().scheme === 'system') apply(config())
    }
    const syncStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) apply(loadConfig())
    }
    media?.addEventListener('change', syncSystem)
    window.addEventListener('storage', syncStorage)
    return () => {
      media?.removeEventListener('change', syncSystem)
      window.removeEventListener('storage', syncStorage)
    }
  })

  function update(patch: Partial<Config>) {
    const next = { ...config(), ...patch }
    apply(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      /* Session only in private mode. */
    }
  }
  function toggleTheme() {
    const next = scheme() === 'dark' ? 'light' : 'dark'
    update({ scheme: next === system() ? 'system' : next })
  }
  return { theme, update, swapping, toggleTheme, preference: () => config().scheme }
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
            data-accent={value}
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
  const { theme, preference, update } = useStudio()
  const { Feedback, copy } = createClipboard()
  const [open, setOpen] = createSignal(false)
  const snippet = () =>
    '<div\n' +
    (['scheme', ...keys] as const)
      .map((name) => '  data-' + (name === 'scheme' ? 'theme' : name) + '="' + theme()[name] + '"')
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
            <label>
              Appearance
              <select
                data-picker=""
                value={preference()}
                onChange={(e) => update({ scheme: e.currentTarget.value as Preference })}
              >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <For each={keys.filter((key) => key !== 'accent')}>
              {(name) => (
                <label>
                  {labels[name]}
                  <select
                    data-picker=""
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
              onClick={() => update({ ...defaults, scheme: preference() })}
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
