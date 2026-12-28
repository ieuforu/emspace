import { createSignal, For, Show } from 'solid-js'
import { Button, Drawer, Icon, IconButton } from 'emspace'
import { themes } from './themes'
import './Store.css'

const flavors = [
  {
    fruit: 'Lime',
    herb: 'Basil',
    color: '#d0f448',
    ink: '#143923',
    description: 'A sharp squeeze of lime followed by a handful of sweet basil.',
  },
  {
    fruit: 'Peach',
    herb: 'Ginger',
    color: '#ff9987',
    ink: '#601b18',
    description: 'Juicy yellow peaches with a slow, warming kick of ginger.',
  },
  {
    fruit: 'Plum',
    herb: 'Mint',
    color: '#c3affe',
    ink: '#312057',
    description: 'Tart little plums, a few sprigs of mint and a cool finish.',
  },
]
const price = 18
const label = (flavor: (typeof flavors)[number]) => flavor.fruit + ' & ' + flavor.herb

function Blossom() {
  return (
    <svg viewBox="0 0 200 200" fill="currentColor" aria-hidden="true">
      <For each={[0, 45, 90, 135, 180, 225, 270, 315]}>
        {(angle) => (
          <ellipse cx="100" cy="51" rx="19" ry="48" transform={'rotate(' + angle + ' 100 100)'} />
        )}
      </For>
      <circle cx="100" cy="100" r="17" />
    </svg>
  )
}

export function Store() {
  const [selection, setSelection] = createSignal(0)
  const [basket, setBasket] = createSignal([0, 0, 0])
  const [open, setOpen] = createSignal(false)
  const [removed, setRemoved] = createSignal<number>()
  let undo!: HTMLButtonElement
  let bag!: HTMLDivElement
  const total = () => basket().reduce((a, b) => a + b, 0)
  const item = () => flavors[selection()]
  function adjust(index: number, change: number) {
    const deleting = change < 0 && basket()[index] === 1
    setRemoved(deleting ? index : undefined)
    setBasket((prev) => prev.map((n, i) => (i === index ? Math.max(0, n + change) : n)))
    if (deleting) queueMicrotask(() => undo?.focus())
  }
  function restore() {
    const index = removed()
    if (index === undefined) return
    adjust(index, 1)
    queueMicrotask(() =>
      bag.querySelector<HTMLButtonElement>('[data-flavor="' + index + '"]')?.focus(),
    )
  }
  return (
    <section
      class="sprig"
      aria-label="Sprig botanical soda"
      {...themes.store}
      style={{ '--sprig-label': item().color, '--sprig-ink': item().ink }}
    >
      <div class="sprig-top">
        <div class="sprig-logo">
          <Blossom />
          Sprig
        </div>
        <Button size="sm" tone="ghost" onClick={() => setOpen(true)}>
          <svg
            aria-hidden="true"
            width="17"
            height="17"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.65"
            stroke-linejoin="round"
          >
            <path d="M3.5 6h13l1 12h-15ZM7 7V5a3 3 0 0 1 6 0v2" />
          </svg>
          Bag ({total()})
        </Button>
      </div>
      <div class="sprig-feature">
        <div class="sprig-copy">
          <div class="sprig-eyebrow">Botanical soda</div>
          <h2 aria-live="polite">
            {item().fruit} <span>&amp; {item().herb}</span>
          </h2>
          <p>{item().description}</p>
          <div class="sprig-flavors" role="group" aria-label="Flavors">
            <For each={flavors}>
              {(flavor, i) => (
                <Button
                  tone="ghost"
                  aria-label={label(flavor)}
                  aria-pressed={selection() === i() ? 'true' : 'false'}
                  onClick={() => setSelection(i())}
                >
                  <span style={{ background: flavor.color, color: flavor.ink }}>
                    {selection() === i() ? <Icon name="check" size={16} /> : null}
                  </span>
                </Button>
              )}
            </For>
          </div>
          <div class="sprig-add">
            <Button
              onClick={() => {
                adjust(selection(), 1)
                setOpen(true)
              }}
            >
              Add to bag <span>${price}</span>
            </Button>
            <span>6 × 330 ml</span>
          </div>
        </div>
        <div class="sprig-art" aria-hidden="true">
          <Blossom />
          <div class="sprig-can">
            <div class="sprig-pack">
              <div>Sprig</div>
              <div>BOTANICAL SODA</div>
              <Blossom />
              <strong>{label(item())}</strong>
              <span>330 ML</span>
            </div>
          </div>
        </div>
      </div>
      <Drawer title={'Your bag (' + total() + ')'} open={open()} onClose={() => setOpen(false)}>
        <div class="sprig-bag" ref={bag}>
          <For each={flavors}>
            {(flavor, i) => (
              <Show when={basket()[i()] > 0}>
                <div class="sprig-line">
                  <span style={{ background: flavor.color, color: flavor.ink }}>
                    <Blossom />
                  </span>
                  <div>
                    <strong>{label(flavor)}</strong>
                    <div class="sprig-quantity">
                      <Button
                        size="sm"
                        tone="secondary"
                        data-flavor={i()}
                        aria-label={'Remove one ' + label(flavor)}
                        onClick={() => adjust(i(), -1)}
                      >
                        −
                      </Button>
                      {basket()[i()]}
                      <IconButton
                        icon="plus"
                        size="sm"
                        tone="secondary"
                        label={'Add one ' + label(flavor)}
                        onClick={() => adjust(i(), 1)}
                      />
                    </div>
                  </div>
                  <span>${basket()[i()] * price}</span>
                </div>
              </Show>
            )}
          </For>
          {total() ? (
            <div class="sprig-total" role="status">
              Subtotal <strong>${price * total()}</strong>
            </div>
          ) : (
            <p role="status">Your bag is empty.</p>
          )}
          <Show when={removed() !== undefined}>
            <div class="sprig-undo">
              <span role="status">{label(flavors[removed()!])} removed</span>
              <Button tone="secondary" size="sm" ref={undo} onClick={restore}>
                Undo
              </Button>
            </div>
          </Show>
          <Button onClick={() => setOpen(false)}>Continue shopping</Button>
        </div>
      </Drawer>
    </section>
  )
}
