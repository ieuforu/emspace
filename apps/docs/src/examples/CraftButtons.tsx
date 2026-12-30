import { createSignal, For, onCleanup } from 'solid-js'
import { Button, ButtonLink, Icon, Spinner, Switch } from 'emspace'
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
          Watch the edges move while the text stays still. Small buttons compress a little more so
          the edges travel a similar distance at every size.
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

function LinkAlignment() {
  const [end, setEnd] = createSignal(false)
  const [large, setLarge] = createSignal(false)
  return (
    <section class="cr-study" aria-labelledby="cr-link">
      <div class="cr-info">
        <h2 id="cr-link">Link alignment</h2>
        <p>
          Follow the text edge as the link grows. Hover or tab to the link to see how far its hit
          area extends past the guide.
        </p>
        <label class="cr-switch">
          <Switch checked={end()} onChange={(e) => setEnd(e.currentTarget.checked)} />
          Align to end
        </label>
        <label class="cr-switch">
          <Switch checked={large()} onChange={(e) => setLarge(e.currentTarget.checked)} />
          Large link
        </label>
        <a class="ds-anchor" href={componentLink('ButtonLink')}>
          ButtonLink docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-links">
        <For each={['Box', 'Text']}>
          {(mode) => (
            <Sample label={mode + ' aligned'} detail={large() ? 'lg' : 'sm'}>
              <div class="cr-link-edge" data-end={end() ? '' : undefined}>
                <strong>Actions</strong>
                <ButtonLink
                  tone="ghost"
                  href={componentLink('Button')}
                  size={large() ? 'lg' : 'sm'}
                  opticallyAlign={mode === 'Box' ? undefined : end() ? 'end' : 'start'}
                >
                  Button
                </ButtonLink>
              </div>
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
      <LinkAlignment />
      <LoadingButton />
    </>
  )
}
