import * as stylex from '@stylexjs/stylex'
import { createChoiceRef } from './pickerFocus'
import { createMemo, createUniqueId, For, omit, Show } from 'solid-js'
import { control, type UIProps } from './base'
import { color, height, radius, motion } from './tokens.stylex'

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
    transitionProperty: 'accent-color, opacity',
    transitionDuration: motion.feedback,
    // Scale the native thumb only. Its travel, hit area and values stay native.
    '@media (prefers-reduced-motion: no-preference)': {
      '::-webkit-slider-thumb': {
        transitionProperty: 'scale',
        transitionDuration: motion.move,
        transitionTimingFunction: motion.spring,
      },
      ':enabled:active::-webkit-slider-thumb': {
        scale: '1.16',
        transitionDuration: motion.press,
        transitionTimingFunction: motion.ease,
      },
    },
  },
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
  // Let the native track follow form resets, step rounding and keyboard input.
  return (
    <>
      <input
        type="range"
        {...rest}
        ref={[bindChoice, props.ref]}
        data-ui-choice=""
        list={props.list ?? (ticks().length ? id : undefined)}
        {...stylex.attrs(control.focus, styles.range, props.xstyle)}
      />
      <Show when={ticks().length > 0}>
        <datalist id={id}>
          <For each={ticks()}>{(mark) => <option value={mark} />}</For>
        </datalist>
      </Show>
    </>
  )
}
