import * as stylex from '@stylexjs/stylex'
import { For } from 'solid-js'
import { control, feedback, field } from './base'
import { Icon } from './Icon'
import { color, font, space } from './tokens.stylex'
import { commitTags, pasteTags, tagKey, type TagValues } from './tagEditing'

const styles = stylex.create({
  root: {
    display: 'flex',
    width: '100%',
    gap: space.sm,
    flexWrap: 'wrap',
    alignItems: 'center',
    padding: space.sm,
    fontSize: font.section,
    lineHeight: space.xl,
    cursor: { default: 'text', ':is([data-disabled])': 'not-allowed' },
    opacity: { ':is([data-disabled])': 0.55 },
  },
  empty: { paddingInline: space.md },
  chip: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    maxWidth: '100%',
    minHeight: space.xl,
    paddingInlineStart: space.sm,
    borderRadius: 'var(--ui-field-radius)',
    cursor: { default: 'pointer', ':has(:disabled)': 'not-allowed' },
    '--tag-highlight': 'light-dark(#dfdfdf, #4f4f4f)',
    backgroundColor: {
      default: 'light-dark(#ededed, #414141)',
      ':focus-within': 'var(--tag-highlight)',
      '@media (hover: hover)': { ':hover:has(:enabled)': 'var(--tag-highlight)' },
    },
  },
  text: {
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  },
  remove: {
    color: 'inherit',
    padding: 0,
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    borderWidth: 0,
    cursor: { default: 'pointer', ':disabled': 'not-allowed' },
    position: 'relative',
    width: '1.375rem',
    height: space.xl,
    backgroundColor: 'transparent',
    opacity: { default: 0.7, ':enabled:hover': 1, ':focus-visible': 1 },
    borderRadius: 'var(--ui-field-radius)',
    // Extend the hit area into the gap, keeping the visual chip at 24px.
    '::after': {
      content: '""',
      position: 'absolute',
      insetBlock: '-0.25rem',
      insetInlineStart: 0,
      insetInlineEnd: '-0.25rem',
    },
    outlineOffset: -2,
  },
  entry: {
    display: 'flex',
    alignItems: 'center',
    flex: '1 1 6rem',
    minWidth: 0,
  },
  input: {
    boxSizing: 'border-box',
    flex: 1,
    minWidth: 0,
    width: 0,
    padding: 0,
    borderWidth: 0,
    minHeight: '1.5rem',
    color: { default: color.text, '::placeholder': color.muted },
    backgroundColor: 'transparent',
    font: 'inherit',
    outline: 'none',
    cursor: { ':disabled': 'not-allowed' },
  },
  count: {
    color: color.muted,
    fontSize: font.xs,
    paddingInline: space.xs,
    fontVariantNumeric: 'tabular-nums',
    overflowWrap: 'anywhere',
  },
})

export type TagInputProps = TagValues & {
  label: string
  name?: string
  id?: string
  placeholder?: string
  removeLabel?: (tag: string) => string
  'aria-invalid'?: 'true' | 'false'
  'aria-describedby'?: string
  xstyle?: stylex.StyleXStyles
}

export function TagInput(props: TagInputProps) {
  let input!: HTMLInputElement
  let composing = false
  return (
    <div
      data-tag-input=""
      data-disabled={props.disabled ? '' : undefined}
      aria-invalid={props['aria-invalid']}
      {...stylex.attrs(
        control.base,
        feedback.paint,
        field.base,
        styles.root,
        !props.value.length && styles.empty,
        props.xstyle,
      )}
      onMouseDown={(event) => {
        if (props.disabled || event.button !== 0 || event.target.closest('input,button')) return
        event.preventDefault()
        const remove = event.target.closest('[data-tag]')?.querySelector('button')
        ;(remove ?? input).focus()
      }}
      onKeyDown={(event) => {
        if (
          composing ||
          event.isComposing ||
          event.keyCode === 229 ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey
        )
          return
        if (tagKey(props, input, event.target, event.key)) event.preventDefault()
      }}
    >
      <For each={props.value}>
        {(tag) => (
          <span data-tag="" {...stylex.attrs(feedback.paint, styles.chip)}>
            <span title={tag} dir="auto" {...stylex.attrs(styles.text)}>
              {tag}
            </span>
            <button
              type="button"
              tabindex={-1}
              aria-label={props.removeLabel?.(tag) ?? 'Remove ' + tag}
              disabled={props.disabled}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                input.focus()
                props.onValueChange(props.value.filter((value) => value !== tag))
              }}
              {...stylex.attrs(control.focus, feedback.paint, styles.remove)}
            >
              <Icon name="close" size={14} />
            </button>
            {props.name ? (
              <input type="hidden" name={props.name} value={tag} disabled={props.disabled} />
            ) : null}
          </span>
        )}
      </For>
      <div {...stylex.attrs(styles.entry)}>
        <input
          ref={input}
          id={props.id}
          aria-label={props.label}
          aria-describedby={props['aria-describedby']}
          aria-invalid={props['aria-invalid']}
          disabled={props.disabled}
          placeholder={props.value.length ? undefined : props.placeholder}
          onCompositionStart={() => {
            composing = true
          }}
          onCompositionEnd={() => {
            composing = false
          }}
          onBlur={(event) => {
            if (
              !composing &&
              !input.closest('[data-tag-input]')?.contains(event.relatedTarget as Node | null)
            )
              commitTags(props, input)
          }}
          onPaste={(event) => {
            if (
              !composing &&
              pasteTags(props, input, event.clipboardData?.getData('text/plain') ?? '')
            )
              event.preventDefault()
          }}
          {...stylex.attrs(styles.input)}
        />
        {props.maxTags !== undefined ? (
          <span role="status" {...stylex.attrs(styles.count)}>
            {props.value.length} / {props.maxTags}
          </span>
        ) : null}
      </div>
    </div>
  )
}
