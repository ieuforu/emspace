import { products } from '../recipes/products'
import { catalog } from '../catalog/directory'
import { paths } from '../router'

export const componentLink = (name: string) => paths.ui() + '?component=' + encodeURIComponent(name)
export const exampleLink = (name: string) =>
  paths.examples() + '?example=' + encodeURIComponent(name)
export const sections = [
  { label: 'Components', value: paths.ui() },
  { label: 'Tokens', value: paths.tokens() },
  { label: 'Typography', value: paths.typography() },
  { label: 'Motion', value: paths.motion() },
  { label: 'Craft', value: paths.craft() },
  { label: 'Patterns', value: paths.patterns() },
  { label: 'Examples', value: paths.examples() },
  { label: 'Agents', value: paths.agents() },
]
export const options = [
  ...sections,
  { label: 'Projects', value: paths.projects() },
  { label: 'All controls', value: paths.playground() },
  ...products.map((item) => ({
    label: item.label,
    hint: item.hint,
    value: exampleLink(item.value),
  })),
  ...catalog.map((item) => ({
    label: item.name,
    value: componentLink(item.name),
    hint: item.group,
  })),
]
