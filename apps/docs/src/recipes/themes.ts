import type { ThemeOptions } from 'emspace'

type Scope = {
  [K in keyof ThemeOptions as K extends 'scheme' ? 'data-theme' : `data-${K}`]?: ThemeOptions[K]
}

// Each product only sets the axes it owns. Metrics and Projects inherit the site's scheme.
export const themes = {
  journal: {
    'data-theme': 'light',
    'data-material': 'flat',
    'data-font': 'serif',
    'data-radius': 'sharp',
  },
  audio: {
    'data-theme': 'dark',
    'data-accent': 'ember',
    'data-material': 'tactile',
    'data-radius': 'default',
    'data-font': 'mono',
  },
  metrics: {
    'data-density': 'compact',
    'data-radius': 'sharp',
    'data-accent': 'blue',
    'data-material': 'flat',
  },
  store: {
    'data-theme': 'light',
    'data-font': 'sans',
    'data-radius': 'round',
    'data-material': 'flat',
    'data-density': 'comfortable',
  },
  projects: { 'data-density': 'compact' },
} as const satisfies Record<string, Scope>
