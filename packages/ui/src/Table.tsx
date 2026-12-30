import { control } from './base'
import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { createSignal, createMemo, For, onSettled } from 'solid-js'
import { color, font, space, height, motion } from './tokens.stylex'

const styles = stylex.create({
  wrap: {
    overflowX: 'auto',
    outlineOffset: -2,
    outlineColor: color.accent,
    // Clip the scrolling surface itself. A card keeps its other focus rings visible.
    borderRadius: 'var(--ui-table-radius)',
    '--ui-table-radius': {
      default: '0px',
      ':only-child': 'max(0px, var(--ui-card-radius, 0px) - var(--ui-card-inset, 0px))',
    },
  },
  table: {
    // Keep the first and last columns clear of deeply rounded corners.
    '--ui-table-inset': 'max(var(--ui-control-padding), var(--ui-table-radius) * 0.625)',
    borderCollapse: 'collapse',
    width: '100%',
    fontFamily: font.family,
    fontSize: font.control,
    lineHeight: font.controlLine,
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'start',
    whiteSpace: 'nowrap',
  },
  th: {
    backgroundColor: color.page,
    textAlign: 'start',
    fontSize: font.xs,
    lineHeight: 1.5,
    fontWeight: font.medium,
    color: color.muted,
    paddingBlock: space.hair,
    height: height.md,
    boxSizing: 'border-box',
    paddingInline: 'var(--ui-table-inset)',
  },
  numeric: {
    textAlign: 'end',
    fontVariantNumeric: 'lining-nums tabular-nums',
    letterSpacing: 'normal',
  },
  proportional: { fontVariantNumeric: 'lining-nums proportional-nums' },
  sort: {
    display: 'inline-flex',
    alignItems: 'center',
    verticalAlign: 'middle',
    gap: space.xs,
    minHeight: { default: '1.5rem', '@media (pointer: coarse)': '2.5rem' },
    minWidth: '1.5rem',
    cursor: 'pointer',
    color: { default: 'inherit', ':hover': color.accent },
    backgroundColor: 'transparent',
    borderWidth: 0,
    font: 'inherit',
    padding: 0,
    outlineOffset: 1,
  },
  // Leave the label aligned to the figures, with the arrow on its leading edge.
  sortNumeric: { flexDirection: 'row-reverse' },
  arrow: { flexShrink: 0 },
  row: {
    backgroundColor: {
      default: 'transparent',
      '@media (hover:hover)': { ':hover': color.surface },
      ':focus-within': color.surface,
    },
    transitionDuration: motion.feedback,
    transitionProperty: 'background-color',
  },
  cell: {
    paddingInline: 'var(--ui-table-inset)',
    paddingBlock: space.xs,
    height: height.row,
    boxSizing: 'border-box',
    borderTopColor: color.line,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
  },
  empty: { padding: space.xxl, color: color.muted, textAlign: 'center', whiteSpace: 'normal' },
})
export type TableColumn<T> = {
  label: string
  cell: (row: T) => JSX.Element
  compare?: (a: T, b: T) => number
  /** Align the header and figures to the inline end, including RTL layouts. */
  numeric?: boolean
  xstyle?: stylex.StyleXStyles
}
export type TableProps<T> = {
  label: string
  rows: readonly T[]
  columns: readonly TableColumn<T>[]
  /** Numeric columns use tabular lining figures unless explicitly changed. */
  figures?: 'tabular' | 'proportional'
  empty?: JSX.Element
  xstyle?: stylex.StyleXStyles
}
export function Table<T>(props: TableProps<T>) {
  let region!: HTMLDivElement
  let table!: HTMLTableElement
  const [scrollable, setScrollable] = createSignal(false)
  onSettled(() => {
    if (typeof ResizeObserver === 'undefined') {
      setScrollable(true)
      return
    }
    const measure = () => setScrollable(region.scrollWidth > region.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(region)
    observer.observe(table)
    measure()
    return () => observer.disconnect()
  })
  const [sort, setSort] = createSignal<{ label: string; direction: 'ascending' | 'descending' }>()
  const sorted = createMemo(() => {
    const by = sort()
    const compare = props.columns.find((col) => col.label === by?.label)?.compare
    if (!compare) return props.rows
    return [...props.rows].sort((a, b) =>
      by?.direction === 'descending' ? compare(b, a) : compare(a, b),
    )
  })
  return (
    <div
      ref={region}
      tabindex={scrollable() ? 0 : undefined}
      role="region"
      aria-label={props.label}
      {...stylex.attrs(control.focus, styles.wrap, props.xstyle)}
    >
      <table ref={table} aria-label={props.label} {...stylex.attrs(styles.table)}>
        <thead>
          <tr>
            <For each={props.columns}>
              {(col) => {
                const direction = () =>
                  col.compare && sort()?.label === col.label ? sort()?.direction : undefined
                return (
                  <th
                    scope="col"
                    aria-sort={direction()}
                    {...stylex.attrs(
                      styles.th,
                      col.numeric && styles.numeric,
                      col.numeric && props.figures === 'proportional' && styles.proportional,
                      col.xstyle,
                    )}
                  >
                    {col.compare ? (
                      <button
                        type="button"
                        {...stylex.attrs(
                          control.focus,
                          styles.sort,
                          col.numeric && styles.sortNumeric,
                        )}
                        onClick={() =>
                          setSort({
                            label: col.label,
                            direction: direction() === 'ascending' ? 'descending' : 'ascending',
                          })
                        }
                      >
                        {col.label}
                        <svg
                          aria-hidden="true"
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.35"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          {...stylex.attrs(styles.arrow)}
                        >
                          <path
                            d={
                              direction() === 'descending'
                                ? 'M6 1.5v9m-3.5-3.5L6 10.5 9.5 7'
                                : direction() === 'ascending'
                                  ? 'M6 10.5v-9M2.5 5 6 1.5 9.5 5'
                                  : 'm3.5 4 2.5-2.5L8.5 4m-5 4 2.5 2.5L8.5 8'
                            }
                          />
                        </svg>
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                )
              }}
            </For>
          </tr>
        </thead>
        <tbody>
          <For
            each={sorted()}
            fallback={
              <tr>
                <td colspan={props.columns.length} {...stylex.attrs(styles.empty)}>
                  {props.empty ?? 'No results'}
                </td>
              </tr>
            }
          >
            {(row) => (
              <tr {...stylex.attrs(styles.row)}>
                <For each={props.columns}>
                  {(col) => (
                    <td
                      {...stylex.attrs(
                        styles.cell,
                        col.numeric && styles.numeric,
                        col.numeric && props.figures === 'proportional' && styles.proportional,
                        col.xstyle,
                      )}
                    >
                      {col.cell(row)}
                    </td>
                  )}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  )
}
