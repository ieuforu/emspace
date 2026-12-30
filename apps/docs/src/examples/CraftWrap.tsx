import { createSignal, For } from 'solid-js'
import { Icon, MultiSelect } from 'emspace'
import { componentLink } from '../studio/links'
import { Adjustment, Sample } from './CraftParts'

const topics = ['Design', 'Product', 'Research', 'Writing'].map((label) => ({
  value: label,
  label,
}))

export function CraftWrap() {
  const [width, setWidth] = createSignal(272)
  const [selected, setSelected] = createSignal(['Design', 'Product'])
  return (
    <section class="cr-study" aria-labelledby="cr-wrap">
      <div class="cr-info">
        <h2 id="cr-wrap">Keeping controls together</h2>
        <p>
          Narrow the field or add a topic. In the second field, the arrow moves with the input so it
          never ends up on a line of its own.
        </p>
        <Adjustment label="Field width" min={180} max={320} value={width()} update={setWidth} />
        <a href={componentLink('MultiSelect')} class="ds-anchor">
          MultiSelect docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-wrap" style={{ '--cr-field': width() + 'px' }}>
        <For each={['Separate', 'Together']}>
          {(mode) => (
            <Sample label={mode} detail={mode === 'Separate' ? 'Loose arrow' : 'Paired with input'}>
              <div class="cr-topics">
                <MultiSelect
                  label={mode + ' topics'}
                  options={topics}
                  value={selected()}
                  onValueChange={setSelected}
                  placeholder="Add topic…"
                />
              </div>
            </Sample>
          )}
        </For>
      </div>
    </section>
  )
}
