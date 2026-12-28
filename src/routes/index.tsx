import { Title } from '@solidjs/meta'
import { createSignal, For } from 'solid-js'
import { catalog } from '../catalog/directory'
import { paths } from '../router'
import { componentLink } from '../studio/links'
import { Sculpture } from '../studio/Sculpture'
import { Customize, Preview } from '../studio/theme'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Slider } from '../ui/Slider'
import { Switch } from '../ui/Switch'
import { Toast, createToaster } from '../ui/Toast'
import { Checkbox } from '../ui/Checkbox'
import { DatePicker } from '../ui/DatePicker'
import './home.css'

function Gallery() {
  const [saved, setSaved] = createSignal(false)
  const [on, setOn] = createSignal(true)
  const [light, setLight] = createSignal(68)
  const [date, setDate] = createSignal('')
  const [checked, setChecked] = createSignal(true)
  const toaster = createToaster()
  const tiles = [
    {
      name: 'Button',
      example: () => (
        <Button aria-pressed={saved() ? 'true' : 'false'} onClick={() => setSaved((prev) => !prev)}>
          <Icon name="star" size={16} filled={saved()} />
          {saved() ? 'Starred' : 'Star project'}
        </Button>
      ),
    },
    {
      name: 'Switch',
      example: () => (
        <label class="ds-sample">
          <Switch checked={on()} onChange={(e) => setOn(e.currentTarget.checked)} />
          Focus mode
        </label>
      ),
    },
    {
      name: 'Slider',
      example: () => (
        <div class="ds-sample ds-brightness">
          <span style={{ transform: 'rotate(' + light() + 'deg)' }}>
            <Icon name="sun" size={19} />
          </span>
          <Slider
            aria-label="Brightness"
            value={light()}
            onInput={(e) => setLight(e.currentTarget.valueAsNumber)}
          />
          <span>{light()}%</span>
        </div>
      ),
    },
    {
      name: 'DatePicker',
      example: () => <DatePicker label="Choose a date" value={date()} onValueChange={setDate} />,
    },
    {
      name: 'Checkbox',
      example: () => (
        <label class="ds-sample">
          <Checkbox checked={checked()} onChange={(e) => setChecked(e.currentTarget.checked)} />
          Email notifications
        </label>
      ),
    },
    {
      name: 'Toast',
      example: () => (
        <Button tone="secondary" onClick={() => toaster.show('Your changes have been saved.')}>
          Show toast
        </Button>
      ),
    },
  ]
  return (
    <section class="ds-gallery" aria-label="Live components">
      <div class="ds-bar">
        <h2>Live preview</h2>
        <Customize />
      </div>
      <Preview>
        <div class="ds-tiles">
          <For each={tiles}>
            {(tile) => (
              <div class="ds-tile">
                <div class="ds-tile-center">{tile.example()}</div>
                <a href={componentLink(tile.name)}>
                  {tile.name}
                  <Icon name="arrowRight" size={15} />
                </a>
              </div>
            )}
          </For>
        </div>
        <Toast toaster={toaster} />
      </Preview>
      <div class="ds-gallery-bottom">
        <a href={paths.ui()} class="ds-anchor">
          Browse all {catalog.length} components <Icon name="arrowRight" size={16} />
        </a>
        <a href={paths.playground()} class="ds-anchor">
          Playground <Icon name="arrowRight" size={16} />
        </a>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <main class="ds-frame">
      <Title>Emspace · Design system for Solid 2</Title>
      <div class="ds-hero">
        <div class="ds-intro">
          <h1>
            <img
              class="ds-wordmark"
              src="/brand/wordmark.svg"
              alt="Emspace"
              width="464"
              height="99"
            />
          </h1>
          <p>
            <span>A design system for Solid 2.</span> Adjust type, color, and motion across{' '}
            {catalog.length} live components.
          </p>
          <div class="ds-hero-links">
            <a href={paths.ui()} class="ds-cta">
              Explore components <Icon name="arrowRight" size={17} />
            </a>
            <a href={paths.examples()} class="ds-cta ds-secondary">
              View examples
            </a>
          </div>
        </div>
        <Sculpture />
      </div>
      <Gallery />
    </main>
  )
}
