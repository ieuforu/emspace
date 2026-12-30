import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { expect, test } from 'vitest'
import { Icon, IconButton, iconNames, type IconName } from './Icon'
import { iconPaths, iconStroke } from './iconGeometry'

test('growing an icon never makes its painted stroke thinner', () => {
  for (const weight of ['regular', 'medium', 'bold'] as const) {
    let previous = 1
    for (let size = 12; size <= 24; size++) {
      const painted = (iconStroke(size, weight) * size) / 24
      expect(painted).toBeGreaterThanOrEqual(previous)
      previous = painted
    }
  }
})

test('a live icon preview keeps its label and renders every named path on the same grid', () => {
  const [name, setName] = createSignal<IconName>('plus')
  const { getByRole } = render(() => <Icon name={name()} label="Preview" />)
  const preview = getByRole('img', { name: 'Preview' })
  expect(preview).toHaveAttribute('viewBox', '0 0 24 24')
  expect(preview).toHaveAttribute('stroke', 'currentColor')
  expect(preview).toHaveAttribute('stroke-width', String(iconStroke()))
  for (const key of iconNames) {
    setName(key)
    flush()
    expect(preview).toHaveAttribute('data-icon', key)
    expect(preview.querySelector('path')).toHaveAttribute('d', iconPaths[key])
  }
})

test('an icon-only action exposes its name once', () => {
  const { getByRole, queryByRole } = render(() => <IconButton icon="download" label="Download" />)
  const action = getByRole('button', { name: 'Download' })
  expect(queryByRole('img')).toBeNull()
  expect(action.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
})
