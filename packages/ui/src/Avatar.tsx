import type { JSX } from '@solidjs/web'
import * as stylex from '@stylexjs/stylex'
import { createSignal, onSettled, Show } from 'solid-js'
import { color, font, motion, radius } from './tokens.stylex'

const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-grid',
    gridTemplateColumns: '100%',
    gridTemplateRows: '100%',
    placeItems: 'center',
    verticalAlign: 'middle',
    flexShrink: 0,
    overflow: 'hidden',
    '--avatar-size': '1.75rem',
    width: 'var(--avatar-size)',
    height: 'var(--avatar-size)',
    borderRadius: radius.full,
    backgroundColor: 'light-dark(var(--ui-gray-150), var(--ui-gray-100))',
    color: color.text,
    fontFamily: font.family,
    lineHeight: 1,
    fontSize: 'calc(var(--avatar-size) * 0.37)',
    fontWeight: font.bold,
    letterSpacing: 'var(--ui-script-tracking, -0.015em)',
    '@media (forced-colors: active)': { outline: '1px solid CanvasText' },
    userSelect: 'none',
  },
  small: { '--avatar-size': '1.5rem' },
  sized: (size: number) => ({
    '--avatar-size': size + 'px',
  }),
  icon: { display: 'grid', placeItems: 'center', width: '70%', height: '70%' },
  count: (length: number) => ({
    fontSize: 'calc(var(--avatar-size) * ' + Math.min(0.45, 1.12 / length) + ')',
    fontVariantNumeric: 'lining-nums tabular-nums',
  }),
  image: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    borderRadius: 'inherit',
    objectFit: 'cover',
    outline: '1px solid light-dark(rgb(0 0 0 / 4%), rgb(255 255 255 / 15%))',
    outlineOffset: -1,
    pointerEvents: 'none',
    opacity: 0,
    transitionProperty: 'opacity',
    transitionDuration: motion.feedback,
    transitionTimingFunction: motion.ease,
  },
  loaded: { opacity: 1 },
})
export type AvatarProps = {
  name: string
  src?: string
  small?: boolean
  /** Diameter in pixels. Takes precedence over small. */
  size?: number
  icon?: JSX.Element
  /** Provide a localized accessible name for the additional people. */
  overflowCount?: number
  decorative?: boolean
  xstyle?: stylex.StyleXStyles
}
// Keep combining marks and emoji sequences intact when an image fails.
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (
    [parts[0], parts.length > 1 ? parts.at(-1) : '']
      .map((word) => graphemes.segment(word ?? '').containing(0)?.segment)
      .join('')
      .toUpperCase() || '?'
  )
}
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 0 })

// Each URL owns its load events. A late response must never reveal a different portrait.
function Portrait(props: { src: string; children: JSX.Element }) {
  const [status, setStatus] = createSignal<'loaded' | 'error'>()
  let image: HTMLImageElement | undefined
  onSettled(() => {
    // Cached images may finish before hydration attaches the event handlers.
    if (image?.complete) setStatus(image.naturalWidth ? 'loaded' : 'error')
  })
  return (
    <>
      {status() !== 'loaded' ? props.children : null}
      {status() !== 'error' ? (
        <img
          ref={image}
          alt=""
          src={props.src}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          {...stylex.attrs(styles.image, status() === 'loaded' && styles.loaded)}
        />
      ) : null}
    </>
  )
}

export function Avatar(props: AvatarProps) {
  const fallback = () => {
    const icon = props.icon
    if (icon)
      return (
        <span data-ui-avatar-icon="" aria-hidden="true" {...stylex.attrs(styles.icon)}>
          {icon}
        </span>
      )
    const count = props.overflowCount
    if (count && Number.isSafeInteger(count) && count > 0) {
      const label = '+' + compact.format(count).toLowerCase()
      return (
        <span dir="ltr" {...stylex.attrs(styles.count(label.length))}>
          {label}
        </span>
      )
    }
    return initials(props.name)
  }
  return (
    <span
      role={props.decorative ? undefined : 'img'}
      aria-label={props.decorative ? undefined : props.name}
      aria-hidden={props.decorative ? 'true' : undefined}
      {...stylex.attrs(
        styles.root,
        props.small && styles.small,
        props.size !== undefined &&
          props.size > 0 &&
          Number.isFinite(props.size) &&
          styles.sized(props.size),
        props.xstyle,
      )}
    >
      <Show keyed when={props.src} fallback={fallback()}>
        {(src) => <Portrait src={src}>{fallback()}</Portrait>}
      </Show>
    </span>
  )
}
