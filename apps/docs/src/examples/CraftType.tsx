import { createSignal, For } from 'solid-js'
import { Icon, Switch, Text } from 'emspace'
import { paths } from '../router'
import { Adjustment, Sample } from './CraftParts'
import './craft-type.css'

export function CraftType() {
  const [width, setWidth] = createSignal(205)
  const [mark, setMark] = createSignal(true)
  return (
    <section class="cr-study" aria-labelledby="cr-type">
      <div class="cr-info">
        <h2 id="cr-type">Mixed scripts</h2>
        <p>
          Narrow the column and watch where the line breaks. The second sample adds space around
          Latin letters and numbers and keeps both 38 km and the final phrase together.
        </p>
        <Adjustment label="Column width" min={140} max={260} value={width()} update={setWidth} />
        <label class="cr-switch">
          <Switch checked={mark()} onChange={(e) => setMark(e.currentTarget.checked)} />
          Highlight distance
        </label>
        <a href={paths.typography()} class="ds-anchor">
          Typography <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-composition" style={{ '--cr-measure': width() + 'px' }}>
        <For each={['Default', 'Adjusted']}>
          {(label) => (
            <Sample label={label} detail={label === 'Default' ? 'Plain text' : 'Text · zh-CN'}>
              <div class="cr-reading" data-highlight={mark() ? '' : undefined}>
                <Text lang="zh-CN" variant="body-lg">
                  「东港」站的Local列车每天06:18出发。沿海行驶
                  <span data-ui-keep={label === 'Adjusted' ? '' : undefined}>38 km</span>
                  ，坐在12A正好能
                  <span data-ui-keep={label === 'Adjusted' ? '' : undefined}>看日出</span>。
                </Text>
              </div>
            </Sample>
          )}
        </For>
      </div>
    </section>
  )
}
