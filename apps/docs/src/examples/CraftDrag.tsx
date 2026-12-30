import { createSignal, createUniqueId, For } from 'solid-js'
import { Icon, Resizable, Slider, Switch } from 'emspace'
import { componentLink } from '../studio/links'
import { Sample } from './CraftParts'
import './craft-drag.css'

function DragSample(props: { assisted: boolean; vertical: boolean }) {
  const [size, setSize] = createSignal(40)
  const [level, setLevel] = createSignal(40)
  const ticks = createUniqueId()
  const mode = () => (props.assisted ? 'Assisted' : 'Free')
  return (
    <Sample label={mode()} detail={props.assisted ? 'Center snap' : 'No snap'}>
      <div class="cr-split">
        <Resizable
          label={mode() + ' split'}
          orientation={props.vertical ? 'vertical' : 'horizontal'}
          snapToCenter={props.assisted}
          onSizeChange={setSize}
          first={<div class="cr-pane">{Math.round(size())}%</div>}
          second={<div class="cr-pane cr-hatch">{100 - Math.round(size())}%</div>}
        />
        <label class="cr-adjust">
          <span>
            Level <span aria-hidden="true">{level()}%</span>
          </span>
          <Slider
            aria-label={'Level · ' + mode()}
            aria-valuetext={level() + '%'}
            min={0}
            max={100}
            value={level()}
            list={props.assisted ? ticks : undefined}
            onInput={(event) => setLevel(event.currentTarget.valueAsNumber)}
          />
        </label>
        {props.assisted ? (
          <datalist id={ticks}>
            <option value="50" />
          </datalist>
        ) : null}
      </div>
    </Sample>
  )
}

export function CraftDrag() {
  const [vertical, setVertical] = createSignal(false)
  return (
    <section class="cr-study" aria-labelledby="cr-drag">
      <div class="cr-info">
        <h2 id="cr-drag">Drag and release</h2>
        <p>
          Drag the assisted divider until it lights up, then release for an even split. Try the
          midpoint tick on the slider too. Arrow keys still move one step at a time.
        </p>
        <label class="cr-switch">
          <Switch
            checked={vertical()}
            onChange={(event) => setVertical(event.currentTarget.checked)}
          />
          Stack panes
        </label>
        <a href={componentLink('Resizable')} class="ds-anchor">
          Resizable docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-drag">
        <For each={[false, true]}>
          {(assisted) => <DragSample assisted={assisted} vertical={vertical()} />}
        </For>
      </div>
    </section>
  )
}
