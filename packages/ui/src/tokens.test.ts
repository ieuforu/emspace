import { expect, test } from 'vitest'
import { colorRoles, cssTokens } from './index'

test('palette and surface colors cover the CSS color API without overlaps', () => {
  const { panel, stroke, scrim, ...palette } = cssTokens.color
  expect(Object.keys(palette).sort()).toEqual(Object.keys(colorRoles).sort())
  expect({ panel, stroke, scrim }).toEqual({
    panel: 'var(--ui-panel)',
    stroke: 'var(--ui-stroke)',
    scrim: 'var(--ui-scrim)',
  })
  expect(palette.active).toBe('var(--ui-active)')
})
