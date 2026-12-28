import { catalog } from '../catalog/directory'
import { paths } from '../router'

export const componentLink = (name: string) => paths.ui() + '?component=' + encodeURIComponent(name)
export const sections = [
  { label: 'Components', value: paths.ui() },
  { label: 'Tokens', value: paths.tokens() },
  { label: 'Typography', value: paths.typography() },
  { label: 'Motion', value: paths.motion() },
  { label: 'Patterns', value: paths.patterns() },
  { label: 'Examples', value: paths.examples() },
]
export const options = [
  ...sections,
  { label: 'Projects', value: paths.projects() },
  { label: 'All controls', value: paths.playground() },
  ...catalog.map((item) => ({
    label: item.name,
    value: componentLink(item.name),
    hint: item.group,
  })),
]
