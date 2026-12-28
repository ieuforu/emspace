export const products = [
  { value: 'journal', label: 'Journal', component: 'Journal', hint: 'Offprint · Reading notes' },
  { value: 'audio', label: 'Audio', component: 'AudioDeck', hint: 'Rotor · Local playback' },
  { value: 'metrics', label: 'Metrics', component: 'Metrics', hint: 'Acquisition · Analytics' },
  { value: 'store', label: 'Store', component: 'Store', hint: 'Sprig · Shopping bag' },
] as const
export type Product = (typeof products)[number]
