import * as stylex from '@stylexjs/stylex'
import { omit } from 'solid-js'
import { control, type UIProps } from './base'
import { color, motion } from './tokens.stylex'

const styles = stylex.create({
  link: {
    color: 'inherit',
    borderRadius: '0.2em',
    outlineOffset: 2,
    overflowWrap: 'anywhere',
    textDecorationLine: {
      default: 'none',
      '@media (hover: hover)': { ':hover': 'underline' },
      '@media (forced-colors: active)': 'underline',
      ':focus-visible': 'underline',
    },
    textDecorationThickness: 'max(1px, 0.065em)',
    textUnderlineOffset: '0.18em',
    textDecorationColor: {
      default: 'color-mix(in oklab, currentColor 65%, transparent)',
      '@media (hover: hover)': { ':hover': 'currentColor' },
    },
    transitionProperty: 'text-decoration-color, color',
    transitionDuration: motion.feedback,
    transitionTimingFunction: motion.ease,
  },
  primary: { color: color.info },
  underline: { textDecorationLine: 'underline' },
})

export type TextLinkProps = Omit<UIProps<'a'>, 'href'> & {
  href: string
  primary?: boolean
  underline?: boolean
}

export function TextLink(props: TextLinkProps) {
  const rest = omit(props, 'primary', 'underline', 'xstyle', 'children', 'rel')
  const rel = () => {
    if (!props.target || props.target.toLowerCase() !== '_blank') return props.rel
    const tokens = (props.rel || '')
      .split(/\s+/)
      .filter((t) => t && !/^(opener|noopener|noreferrer)$/i.test(t))
    return [...tokens, 'noopener', 'noreferrer'].join(' ')
  }
  return (
    <a
      {...rest}
      rel={rel()}
      {...stylex.attrs(
        control.focus,
        styles.link,
        props.primary && styles.primary,
        (props.underline ?? !props.primary) && styles.underline,
        props.xstyle,
      )}
    >
      {props.children}
    </a>
  )
}
