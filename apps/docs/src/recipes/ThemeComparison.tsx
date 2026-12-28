import { createSignal, For } from 'solid-js'
import { Button, Icon, Input } from 'emspace'
import { createClipboard } from '../studio/theme'
import { themes } from './themes'

const notes = {
  journal: 'Serif type sets the pace for reading. Flat controls keep the illustration in focus.',
  audio:
    'Fixed-width digits keep the timer steady. Raised keys give playback controls a physical edge.',
  metrics: 'Compact rows line up for scanning. Blue marks the series you’re inspecting.',
  store: 'Roomy controls are easy to tap. Round ends echo the shape of the can.',
  projects:
    'Compact controls leave room for more projects. The workspace follows your color scheme.',
}
const names = Object.keys(themes) as (keyof typeof themes)[]

export function ThemeComparison() {
  const { copy, Feedback } = createClipboard()
  const [sample, setSample] = createSignal('Field notes 03')
  return (
    <section class="theme-comparison" aria-label="Compare themes">
      <p>
        Type in any row to compare the same controls. Copy the theme attributes to reuse them.
        Artwork and product colors stay in the examples.
      </p>
      <For each={names}>
        {(name) => {
          const scope = themes[name]
          const attributes = Object.entries(scope)
            .map(([key, value]) => `  ${key}="${value}"`)
            .join('\n')
          return (
            <div class="theme-pair">
              <div>
                <h2>{name}</h2>
                <p>{notes[name]}</p>
              </div>
              <div class="theme-sample" {...scope}>
                <div>
                  <Input
                    aria-label={name + ' sample'}
                    value={sample()}
                    onInput={(e) => setSample(e.currentTarget.value)}
                  />
                  <Button
                    aria-label={'Copy ' + name + ' theme'}
                    onClick={() => copy(`<div\n${attributes}\n>\n  {props.children}\n</div>`)}
                  >
                    <Icon name="copy" size={16} /> Copy
                  </Button>
                </div>
                <code>{Object.values(scope).join(' · ')}</code>
              </div>
            </div>
          )
        }}
      </For>
      <Feedback />
    </section>
  )
}
