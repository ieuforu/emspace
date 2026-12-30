import { products } from '../recipes/products'
import { catalog } from '../catalog/directory'
import { paths } from '../router'

export const componentLink = (name: string) => paths.ui() + '?component=' + encodeURIComponent(name)
export const exampleLink = (name: string) =>
  paths.examples() + '?example=' + encodeURIComponent(name)
export const sections = [
  { label: 'Components', value: paths.ui() },
  {
    label: 'Foundations',
    id: 'nav-foundations',
    links: [
      { label: 'Tokens', value: paths.tokens() },
      { label: 'Typography', value: paths.typography() },
      { label: 'Motion', value: paths.motion() },
    ],
  },
  { label: 'Craft', value: paths.craft() },
  {
    label: 'Examples',
    id: 'nav-examples',
    links: [
      { label: 'Product examples', value: paths.examples() },
      { label: 'Patterns', value: paths.patterns() },
      { label: 'Projects', value: paths.projects() },
    ],
  },
  { label: 'Agents', value: paths.agents() },
]
export const options = [
  ...sections.flatMap((section) => section.links ?? [section]),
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
