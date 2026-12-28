import { createSignal } from 'solid-js'
import { Tabs } from 'emspace'
import { Journal } from './Journal'
import { AudioDeck } from './AudioDeck'
import { Metrics } from './Metrics'
import { Store } from './Store'
import './Recipes.css'

export function Recipes() {
  const [active, setActive] = createSignal('journal')
  const items = [
    { value: 'journal', label: 'Journal', panel: () => <Journal /> },
    { value: 'audio', label: 'Audio', panel: () => <AudioDeck active={active() === 'audio'} /> },
    { value: 'metrics', label: 'Metrics', panel: () => <Metrics /> },
    { value: 'store', label: 'Store', panel: () => <Store /> },
  ]
  return (
    <div class="recipes">
      <Tabs label="Examples" items={items} value={active()} onValueChange={setActive} lazy />
    </div>
  )
}
