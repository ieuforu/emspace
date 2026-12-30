import { createSignal, For, onCleanup } from 'solid-js'
import { Button, Icon, Spinner, Switch } from 'emspace'
import { componentLink } from '../studio/links'
import { Sample } from './CraftParts'
import './craft-buttons.css'

function PressDepth() {
  const [held, setHeld] = createSignal(false)
  const [magnify, setMagnify] = createSignal(false)
  return (
    <section class="cr-study" aria-labelledby="cr-press">
      <div class="cr-info">
        <h2 id="cr-press">Press depth</h2>
        <p>
          Hold any button and compare the gaps along the top and bottom edges. A little more
          compression on small buttons keeps the travel nearly equal across sizes.
        </p>
        <label class="cr-switch">
          <Switch checked={held()} onChange={(e) => setHeld(e.currentTarget.checked)} />
          Hold all buttons
        </label>
        <label class="cr-switch">
          <Switch checked={magnify()} onChange={(e) => setMagnify(e.currentTarget.checked)} />
          Magnify press ×5
        </label>
      </div>
      <div
        class="cr-pair cr-press"
        data-held={held() ? '' : undefined}
        data-magnify={magnify() ? '' : undefined}
      >
        <For each={['Uniform', 'By size']}>
          {(label) => (
            <Sample label={label} detail={label === 'Uniform' ? 'Same scale' : 'Even travel'}>
              <For each={['sm', 'md', 'lg'] as const}>
                {(size) => (
                  <div class="cr-rest">
                    <Button size={size}>
                      {size === 'sm' ? 'Small' : size === 'lg' ? 'Large' : 'Medium'}
                    </Button>
                  </div>
                )}
              </For>
            </Sample>
          )}
        </For>
      </div>
    </section>
  )
}

function LoadingButton() {
  const [busy, setBusy] = createSignal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(timer))
  function save() {
    if (busy()) return
    setBusy(true)
    timer = setTimeout(() => setBusy(false), 1400)
  }
  return (
    <section class="cr-study" aria-labelledby="cr-loading">
      <div class="cr-info">
        <h2 id="cr-loading">Loading without a shift</h2>
        <p>
          Try either button, or use the switch to pause in the loading state. The second button
          keeps its label in place beneath the spinner.
        </p>
        <label class="cr-switch">
          <Switch
            checked={busy()}
            onChange={(e) => {
              clearTimeout(timer)
              setBusy(e.currentTarget.checked)
            }}
          />
          Loading
        </label>
        <a href={componentLink('Button')} class="ds-anchor">
          Button docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-loading">
        <Sample label="Replace" detail="Content width">
          <Button
            aria-label="Save changes"
            aria-busy={busy() ? 'true' : undefined}
            aria-disabled={busy() ? 'true' : undefined}
            onClick={save}
          >
            {busy() ? <Spinner /> : 'Save changes'}
          </Button>
        </Sample>
        <Sample label="Overlay" detail="Stable width">
          <Button loading={busy()} onClick={save}>
            Save changes
          </Button>
        </Sample>
      </div>
    </section>
  )
}

export function CraftButtons() {
  return (
    <>
      <PressDepth />
      <LoadingButton />
    </>
  )
}
