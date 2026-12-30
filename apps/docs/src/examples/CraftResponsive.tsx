import { createSignal, For, onSettled } from 'solid-js'
import { Button, Card, Dialog, Icon, Tabs } from 'emspace'
import { paths } from '../router'
import { Coast } from './Coast'
import { Adjustment } from './CraftParts'
import './craft-responsive.css'

const palette = ['#142f55', '#2c6094', '#efa160', '#ffd188', '#fff4c5']

function PrintCard() {
  const [saved, setSaved] = createSignal(false)
  const [open, setOpen] = createSignal(false)
  return (
    <Card tone="raised">
      <div class="cr-print">
        <button
          type="button"
          class="cr-art"
          aria-label="Enlarge Coastal light"
          onClick={() => setOpen(true)}
        >
          <Coast />
        </button>
        <div class="cr-print-body">
          <div class="cr-print-tools">
            <h3>Coastal light</h3>
            <Button
              tone="ghost"
              aria-label="Save print"
              aria-pressed={saved() ? 'true' : 'false'}
              onClick={() => setSaved(!saved())}
            >
              <Icon name="star" filled={saved()} size={16} />
              <span>{saved() ? 'Saved' : 'Save'}</span>
            </Button>
          </div>
          <Tabs
            label="Print details"
            items={[
              {
                value: 'notes',
                label: 'Notes',
                panel: () => <p>Last light over the headland. A five-color print.</p>,
              },
              {
                value: 'palette',
                label: 'Palette',
                panel: () => (
                  <div class="cr-inks">
                    <For each={palette}>
                      {(ink) => (
                        <span role="img" aria-label={ink} title={ink} style={{ background: ink }} />
                      )}
                    </For>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>
      <Dialog title="Coastal light" open={open()} onClose={() => setOpen(false)}>
        <div class="cr-enlarged">
          <Coast />
        </div>
      </Dialog>
    </Card>
  )
}

export function CraftResponsive() {
  let stage!: HTMLDivElement
  const [limit, setLimit] = createSignal(600)
  const [requested, setWidth] = createSignal(480)
  const minimum = () => Math.min(180, limit())
  const width = () => Math.min(requested(), limit())
  onSettled(() => {
    const observer = new ResizeObserver(([entry]) => {
      setLimit(Math.max(1, Math.floor(entry.contentRect.width)))
    })
    observer.observe(stage)
    return () => observer.disconnect()
  })

  // The edge is an extra pointer target for the keyboard-accessible width slider.
  let start = 0
  let initial = 0
  let scale = 2
  return (
    <section class="cr-study" aria-labelledby="cr-responsive">
      <div class="cr-info">
        <h2 id="cr-responsive">Room to adapt</h2>
        <p>
          Drag the edge of the print. The artwork stacks above the title, then the save label gives
          way to the star. Your selection stays put.
        </p>
        <Adjustment
          label="Card width"
          min={minimum()}
          max={limit()}
          value={width()}
          update={setWidth}
        />
        <a class="ds-anchor" href={paths.tokens() + '#breakpoints'}>
          Breakpoints <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-canvas" ref={stage}>
        <div class="cr-sheet" style={{ width: width() + 'px' }}>
          <div class="cr-ruler" aria-hidden="true">
            {width()} px
          </div>
          <PrintCard />
          <div
            class="cr-grip"
            aria-hidden="true"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return
              e.currentTarget.setPointerCapture(e.pointerId)
              initial = width()
              start = e.clientX
              scale = e.currentTarget.matches(':dir(rtl)') ? -2 : 2
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
              const next = Math.round(initial + (e.clientX - start) * scale)
              setWidth(Math.max(minimum(), Math.min(limit(), next)))
            }}
            onPointerCancel={() => setWidth(initial)}
          />
        </div>
      </div>
    </section>
  )
}
