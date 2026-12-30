import { onSettled } from 'solid-js'
import { Button, Icon } from 'emspace'
import './layout-transitions.css'

export function LayoutTransitions(props: { pinned: boolean; toggle: () => void }) {
  onSettled(() => {
    if (location.hash === '#layout') document.getElementById('layout')?.scrollIntoView()
  })
  return (
    <section
      id="layout"
      aria-labelledby="mt-layout-title"
      class="mt-layout"
      data-pinned={props.pinned ? '' : undefined}
    >
      <div>
        <h2 id="mt-layout-title">Layout transitions</h2>
        <p>
          Watch the star fill, the heading unfold and the folders change places. Press again
          mid-move to reverse all three.
        </p>
        <Button
          tone="secondary"
          aria-pressed={props.pinned ? 'true' : 'false'}
          onClick={props.toggle}
        >
          <span class="mt-star">
            <Icon name="star" size={16} />
            <Icon name="star" size={16} filled />
          </span>
          Star itinerary
        </Button>
      </div>
      <div class="mt-files" aria-hidden="true">
        <div class="mt-fold">
          <div>
            <small>Starred first</small>
          </div>
        </div>
        <div class="mt-stack">
          <div>
            <Icon name="folder" />
            Bookings<small>12 items</small>
          </div>
          <div>
            <Icon name="folder" />
            Tickets<small>4 items</small>
          </div>
          <div>
            <Icon name="folder" />
            Itinerary
            <small>6 items</small>
            <Icon name="star" size={14} filled />
          </div>
        </div>
      </div>
    </section>
  )
}
