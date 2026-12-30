import type { ComponentName } from './directory'
import type { Demo } from './spec'
import { additions } from './additions'
import { inputs } from './inputs'
import { displays } from './display'
import { feedback } from './feedback'
import { overlays } from './overlays'
import { actions, navigation } from './controls'

export const demos: Record<ComponentName, Demo> = {
  ...actions,
  ...additions,
  ...inputs,
  ...displays,
  ...feedback,
  ...overlays,
  ...navigation,
}
