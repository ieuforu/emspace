import * as stylex from '@stylexjs/stylex'
import { createSignal, onSettled } from 'solid-js'
import { Icon, Switch } from 'emspace'
import { popover } from '#ui/base'
import { search } from '#ui/search.stylex'
import { componentLink } from '../studio/links'
import { Sample } from './CraftParts'

// Pin both menus open to compare the same query across the two layouts.
function Result(props: { empty: boolean; original?: boolean }) {
  const [height, setHeight] = createSignal(0)
  let panel!: HTMLDivElement
  onSettled(() => {
    const observer = new ResizeObserver(() => setHeight(panel.getBoundingClientRect().height))
    observer.observe(panel, { box: 'border-box' })
    return () => observer.disconnect()
  })
  return (
    <Sample
      label={props.original ? 'Separate padding' : 'Shared row'}
      detail={Number(height().toFixed(1)) + ' px'}
    >
      <div class="cr-result">
        <div ref={panel} {...stylex.attrs(popover.surface, search.options)}>
          {props.empty && props.original ? (
            <div {...stylex.attrs(search.empty)}>No results</div>
          ) : (
            <div {...stylex.attrs(search.option, props.empty ? search.emptyRow : search.active)}>
              {props.empty ? 'No results' : 'Design'}
            </div>
          )}
        </div>
      </div>
    </Sample>
  )
}

export function CraftSearch() {
  const [empty, setEmpty] = createSignal(true)
  return (
    <section class="cr-study" aria-labelledby="cr-search">
      <div class="cr-info">
        <h2 id="cr-search">The last match</h2>
        <p>
          Switch between one match and none. The dashed line marks the bottom of a single result.
          Sharing its padding and minimum height keeps the menu steady.
        </p>
        <label class="cr-switch">
          <Switch checked={empty()} onChange={(event) => setEmpty(event.currentTarget.checked)} />
          No matches
        </label>
        <a href={componentLink('MultiSelect')} class="ds-anchor">
          MultiSelect docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-results">
        <Result empty={empty()} original />
        <Result empty={empty()} />
      </div>
    </section>
  )
}
