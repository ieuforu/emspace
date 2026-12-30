import type { JSX } from '@solidjs/web'
import { createSignal } from 'solid-js'

export type Range = { min: number; max: number; start: number }
type Controls = Record<string, boolean | readonly string[] | Range>
type Values<C extends Controls> = {
  [K in keyof C]: C[K] extends readonly string[]
    ? C[K][number]
    : C[K] extends Range
      ? number
      : boolean
}
type Value = string | boolean | number

export function demo<const C extends Controls>(
  controls: C,
  createPreview: (
    read: () => Values<C>,
    change: <K extends keyof C & string>(name: K, value: Values<C>[K]) => void,
  ) => JSX.Element,
  source: (values: Values<C>) => string,
  usage: string,
  keyboard?: string,
) {
  function defaults() {
    return Object.fromEntries(
      Object.entries(controls).map(([key, definition]) => [
        key,
        typeof definition === 'boolean'
          ? definition
          : 'start' in definition
            ? definition.start
            : definition[0],
      ]),
    ) as Values<C>
  }
  function create() {
    const [read, write] = createSignal<Record<string, Value>>(defaults())
    const set = (key: string, value: Value) => write((current) => ({ ...current, [key]: value }))
    const options = () => read() as Values<C>
    return {
      read,
      set,
      view: createPreview(options, set),
      code: () => source(options()),
    }
  }
  return { controls, create, usage, keyboard, defaultCode: () => source(defaults()) }
}

export type Demo = ReturnType<typeof demo>
export type Example = ReturnType<Demo['create']>
export const tones = ['primary', 'secondary', 'outline', 'ghost'] as const
export const sizes = ['md', 'sm', 'lg'] as const

export function flag(name: string, on: boolean) {
  return on ? ' ' + name : ''
}

// Snippets should work outside the docs workspace, including their styles.
export function example(jsx: string, setup = '') {
  const names = Array.from(new Set(Array.from(jsx.matchAll(/<([A-Z]\w*)\b/g), (m) => m[1])))
  if (setup.includes('createToaster(')) names.push('createToaster')
  const helpers = /\bcreateSignal[<(]/.test(setup) ? ['createSignal'] : []
  if (names.includes('For')) helpers.push('For')
  const solid = helpers.length ? `import { ${helpers.join(', ')} } from 'solid-js'\n` : ''
  const indent = (text: string, n: number) => text.replace(/^./gm, (s) => ' '.repeat(n) + s)
  const start = setup ? indent(setup, 2) + '\n\n' : ''
  const body = jsx.includes('\n') ? '(\n' + indent(jsx, 4) + '\n  )' : jsx
  return `import 'emspace/styles.css'
${solid}import { ${names.filter((name) => name !== 'For').join(', ')} } from 'emspace'

export function Example() {
${start}  return ${body}
}`
}
