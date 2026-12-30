import { createSignal, For } from 'solid-js'
import { Button, cssTokens, Icon, Select } from 'emspace'
import { paths } from '../router'
import './craft-colors.css'

const accents = ['ink', 'blue', 'jade', 'ember'] as const
const fills = [
  ['Rest', cssTokens.color.accent],
  ['Hover', cssTokens.color.hover],
  ['Press', cssTokens.color.active],
]
const ramps = {
  gray: [0, 50, 100, 150, 200, 400, 500, 600, 800, 900, 1000],
  alpha: [6, 10, 15, 20],
}

export function CraftColors() {
  const [accent, setAccent] = createSignal('ink')
  const [saved, setSaved] = createSignal(false)
  return (
    <section class="cr-study" aria-labelledby="cr-colors">
      <div class="cr-info">
        <h2 id="cr-colors">Color on press</h2>
        <p>
          Hold the button to see the fill change while the star stays still. Compare the same accent
          on light and dark surfaces.
        </p>
        <label class="cr-accent">
          Button accent
          <Select value={accent()} onChange={(event) => setAccent(event.currentTarget.value)}>
            <For each={accents}>
              {(name) => <option value={name}>{name[0].toUpperCase() + name.slice(1)}</option>}
            </For>
          </Select>
        </label>
        <a class="ds-anchor" href={paths.tokens() + '#token-index'}>
          Find a token <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-colors" data-accent={accent()}>
        <For each={['light', 'dark']}>
          {(scheme) => (
            <figure data-theme={scheme}>
              <figcaption>
                <Icon name={scheme === 'light' ? 'sun' : 'moon'} size={16} />
                {scheme === 'light' ? 'Light' : 'Dark'}
              </figcaption>
              <Button
                aria-label={'Favorite in ' + scheme + ' mode'}
                aria-pressed={saved() ? 'true' : 'false'}
                onClick={() => setSaved(!saved())}
              >
                <Icon name="star" size={18} filled={saved()} /> Favorite
              </Button>
              <div class="cr-fills">
                <For each={fills}>
                  {([name, color]) => (
                    <span>
                      <i style={{ background: color }} />
                      {name}
                    </span>
                  )}
                </For>
              </div>
              <For each={Object.entries(ramps)}>
                {([group, levels]) => (
                  <div class="cr-ramp">
                    {group === 'gray' ? 'Gray' : 'Alpha'}
                    <div>
                      <For each={levels}>
                        {(step) => {
                          const token = '--ui-' + group + '-' + step
                          return <i title={token} style={{ background: 'var(' + token + ')' }} />
                        }}
                      </For>
                    </div>
                  </div>
                )}
              </For>
            </figure>
          )}
        </For>
      </div>
    </section>
  )
}
