import * as stylex from '@stylexjs/stylex'
import { createSignal } from 'solid-js'
import { color, font, radius } from './tokens.stylex'

const styles = stylex.create({
  root: {
    display: 'inline-grid',
    placeItems: 'center',
    verticalAlign: 'middle',
    flexShrink: 0,
    overflow: 'hidden',
    width: '2.25rem',
    height: '2.25rem',
    borderRadius: radius.full,
    backgroundColor: color.tint,
    color: color.accent,
    fontFamily: font.family,
    lineHeight: 1,
    fontSize: font.sm,
    fontWeight: font.strong,
    letterSpacing: 'var(--ui-script-tracking, -0.015em)',
    outline: '1px solid color-mix(in oklab, currentColor 8%, transparent)',
    outlineOffset: -1,
    userSelect: 'none',
  },
  small: { width: '1.75rem', height: '1.75rem', fontSize: font.micro },
  image: { width: '100%', height: '100%', objectFit: 'cover', minHeight: 0 },
})
export type AvatarProps = {
  name: string
  src?: string
  small?: boolean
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
export function Avatar(props: AvatarProps) {
  const [failed, setFailed] = createSignal<string>()
  return (
    <span
      role={props.decorative ? undefined : 'img'}
      aria-label={props.decorative ? undefined : props.name}
      aria-hidden={props.decorative ? 'true' : undefined}
      {...stylex.attrs(styles.root, props.small && styles.small, props.xstyle)}
    >
      {props.src && failed() !== props.src ? (
        <img
          alt=""
          src={props.src}
          onError={() => setFailed(props.src)}
          {...stylex.attrs(styles.image)}
        />
      ) : (
        initials(props.name)
      )}
    </span>
  )
}
