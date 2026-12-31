import * as stylex from '@stylexjs/stylex'
import { createChoiceRef } from './pickerFocus'
import { createMemo, createUniqueId, For, omit, Show } from 'solid-js'
import { control, type UIProps } from './base'
import { color, height, radius, motion, shadow } from './tokens.stylex'

const styles = stylex.create({
  range: {
    display: 'block',
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    height: {
      default: height.md,
      '@media (pointer: coarse)': 'max(2.75rem, var(--ui-control-height))',
    },
    margin: 0,
    touchAction: 'pan-y',
    accentColor: {
      default: color.accent,
      '@media (hover: hover)': { ':enabled:hover': color.hover },
    },
    cursor: { default: 'pointer', ':enabled:active': 'grabbing', ':disabled': 'not-allowed' },
    opacity: { ':disabled': 0.55 },
    borderRadius: radius.sm,
    outlineOffset: 2,
    transitionProperty: 'opacity',
    transitionDuration: motion.feedback,
  },

  // Leave system colors and externally supplied datalists to the browser.
  painted: {
    '@media (forced-colors: none)': {
      appearance: 'none',
      overflow: 'hidden',
      backgroundColor: 'transparent',
      paddingBlock: 0,
      paddingInline: 4,
      backgroundOrigin: 'border-box',
      borderWidth: 0,
      '--slider-shadow': 'inset 0 0 0 0.5px rgb(0 0 0 / 12%), ' + shadow.thumb,
      '--rail-fill': {
        default: color.accent,
        '@media (hover: hover) and (pointer: fine)': { ':enabled:hover': color.hover },
      },
      '--rail-side': { default: '0 0 0 100vmax', ':dir(rtl)': '0 100vmax 0 0' },
      '--tick-origin': { default: 'left', ':dir(rtl)': 'right' },

      // WebKit has no progress pseudo-element. Extend a 4px stripe from the
      // native thumb towards the start, clipped to the rail's rounded ends.
      '::-webkit-slider-runnable-track': {
        height: 28,
        backgroundImage:
          'linear-gradient(transparent 12px, var(--ui-line) 12px 16px, transparent 16px)',
        // Keep room for the thumb shadow outside the rail at both limits.
        mask:
          'linear-gradient(black 12px, transparent 12px 16px, black 16px) center / calc(100% + 8px) 100% no-repeat no-clip, ' +
          'linear-gradient(black 0 0) center / calc(100% - 4px) 100% no-repeat, ' +
          'radial-gradient(circle at 2px center, black 1.5px, transparent 2px), ' +
          'radial-gradient(circle at calc(100% - 2px) center, black 1.5px, transparent 2px)',
      },
      '::-webkit-slider-thumb': {
        appearance: 'none',
        marginTop: 5,
        width: 18,
        height: 18,
        borderRadius: radius.full,
        backgroundColor: 'white',
        boxShadow: 'var(--slider-shadow)',
        borderImage:
          'linear-gradient(transparent 7px, var(--rail-fill) 7px 11px, transparent 11px) 0 1 / var(--rail-side) / var(--rail-side)',
      },
      '::-moz-range-track': {
        height: 4,
        backgroundColor: color.line,
        borderRadius: radius.full,
      },
      '::-moz-range-progress': {
        height: 4,
        backgroundColor: 'var(--rail-fill)',
        borderRadius: radius.full,
      },
      '::-moz-range-thumb': {
        width: 18,
        height: 18,
        borderWidth: 0,
        borderRadius: radius.full,
        backgroundColor: 'white',
        boxShadow: 'var(--slider-shadow)',
      },
      '@media (prefers-reduced-motion: no-preference)': {
        '::-webkit-slider-thumb': {
          transition: 'scale var(--ui-move) ' + motion.spring,
        },
        ':enabled:active::-webkit-slider-thumb': {
          scale: '1.08',
          transitionDuration: motion.press,
        },
        ':enabled:active::-moz-range-thumb': { scale: '1.08', transitionDuration: motion.press },
        '::-moz-range-thumb': {
          transition: 'scale var(--ui-move) ' + motion.spring,
        },
      },
    },
  },
  marked: (dots: string) => ({ backgroundImage: dots }),
})
export type SliderProps = Omit<UIProps<'input'>, 'type' | 'children' | 'value'> & {
  value?: number
  /** Native tick marks. An explicit list takes precedence. */
  marks?: readonly number[]
}
export function Slider(props: SliderProps) {
  const bindChoice = createChoiceRef()
  const rest = omit(props, 'xstyle', 'ref', 'marks', 'list')
  const id = createUniqueId()
  const ticks = createMemo(() => {
    if (props.list != null || !props.marks) return []
    const min = Number(props.min ?? 0)
    const max = Number(props.max ?? 100)
    return [...new Set(props.marks)].filter((value) => value >= min && value <= max)
  })
  // Keep native snapping. Position dots on the thumb's travel, including
  // 4px of padding and the 9px thumb radius at each end.
  const marks = createMemo(() => {
    const min = Number(props.min ?? 0)
    const span = Number(props.max ?? 100) - min
    if (!ticks().length || !Number.isFinite(span) || span <= 0) return
    const dots = ticks()
      .map((value) => {
        const ratio = (value - min) / span
        const x = `calc(13px + (100% - 26px) * ${ratio})`
        return `radial-gradient(circle at var(--tick-origin) ${x} top calc(50% + 12px), var(--ui-edge) 1px, transparent 1.5px)`
      })
      .join(',')
    return styles.marked(dots)
  })
  return (
    <>
      <input
        type="range"
        {...rest}
        ref={[bindChoice, props.ref]}
        data-ui-choice=""
        list={props.list ?? (ticks().length ? id : undefined)}
        {...stylex.attrs(
          control.focus,
          styles.range,
          props.list == null && styles.painted,
          marks(),
          props.xstyle,
        )}
      />
      <Show when={ticks().length > 0}>
        <datalist id={id}>
          <For each={ticks()}>{(mark) => <option value={mark} />}</For>
        </datalist>
      </Show>
    </>
  )
}
