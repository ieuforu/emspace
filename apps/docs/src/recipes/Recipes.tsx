import { useNavigate } from '@solidjs/router'
import { Tabs } from 'emspace'
import { Journal } from './Journal'
import { AudioDeck } from './AudioDeck'
import { Metrics } from './Metrics'
import { Store } from './Store'
import { products, type Product } from './products'
import { exampleLink } from '../studio/links'
import './Frame.css'
import './Recipes.css'

export function Recipes(props: { product: Product }) {
  const navigate = useNavigate()
  const panels = {
    journal: () => <Journal />,
    audio: () => <AudioDeck active={props.product.value === 'audio'} />,
    metrics: () => <Metrics />,
    store: () => <Store />,
  }
  const items = products.map(({ value, label }) => ({ value, label, panel: panels[value] }))
  return (
    <div class="recipes">
      <Tabs
        label="Examples"
        items={items}
        value={props.product.value}
        onValueChange={(value) => navigate(exampleLink(value), { scroll: false })}
        lazy
      />
    </div>
  )
}
