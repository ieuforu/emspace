import * as stylex from '@stylexjs/stylex'
import { createEffect, createMemo, createSignal, For, onCleanup, onSettled } from 'solid-js'
import { control, typography } from './base'
import { IconButton } from './Icon'
import { Tooltip } from './Tooltip'
import { color, font, height, radius, space } from './tokens.stylex'

const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    minWidth: 0,
    maxWidth: '100%',
    backgroundColor: color.surface,
    boxShadow: 'inset 0 0 0 1px ' + color.line,
    borderRadius: radius.md,
    color: color.text,
    '@media (forced-colors: active)': { outline: '1px solid CanvasText' },
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    minHeight: height.sm,
    paddingBlock: space.xs,
    paddingInlineStart: space.lg,
    paddingInlineEnd: space.sm,
    fontFamily: font.family,
    fontSize: font.xs,
    fontWeight: font.medium,
    color: color.muted,
    lineHeight: 1.5,
    borderBottom: '1px solid ' + color.line,
    userSelect: 'none',
  },
  label: {
    flexGrow: 1,
    minWidth: 0,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  status: { whiteSpace: 'nowrap', minWidth: 0, textOverflow: 'ellipsis', overflow: 'hidden' },
  pre: {
    minWidth: 0,
    margin: 0,
    paddingInline: space.lg,
    paddingBlock: space.md,
    overflowX: 'auto',
    outlineOffset: -2,
    borderRadius: radius.md,
    whiteSpace: 'pre',
    tabSize: 2,
    textAlign: 'start',
  },
  code: { display: 'block', width: 'max-content', font: 'inherit' },
  wrap: { width: 'auto', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
  keyword: { color: color.info },
  string: { color: color.success },
  number: { color: color.warning },
  comment: { color: color.muted },
  name: { color: color.danger },
  operator: { color: color.muted },
  plain: { color: color.text },
})

export type CodeBlockProps = {
  children: string
  language?: string
  title?: string
  wrap?: boolean
  copyable?: boolean
  xstyle?: stylex.StyleXStyles
}

export function CodeBlock(props: CodeBlockProps) {
  let pre!: HTMLPreElement
  let code!: HTMLElement
  const [scrollable, setScrollable] = createSignal(false)
  onSettled(() => {
    if (typeof ResizeObserver === 'undefined') {
      setScrollable(true)
      return
    }
    const measure = () => setScrollable(pre.scrollWidth > pre.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(pre)
    observer.observe(code)
    measure()
    return () => observer.disconnect()
  })

  // The server and first client render both use plain text. Only load grammars on demand.
  const [syntax, setSyntax] = createSignal<typeof import('./codeHighlight')>()
  createEffect(
    () => !!props.language,
    (enabled) => {
      if (!enabled) return
      const controller = new AbortController()
      const { signal } = controller
      void import('./codeHighlight').then(
        (module) => {
          // Replacing a selected text node would break manual copy.
          const apply = () => {
            if (signal.aborted) return
            const doc = code.ownerDocument
            const selection = doc.getSelection()
            if (
              selection &&
              !selection.isCollapsed &&
              selection.getRangeAt(0).intersectsNode(code)
            ) {
              doc.addEventListener('selectionchange', apply, { once: true, signal })
            } else setSyntax(module)
          }
          apply()
        },
        () => {
          /* Plain text remains readable when the chunk is unavailable. */
        },
      )
      return () => controller.abort()
    },
  )
  const tokens = createMemo(() => {
    const language = props.language
    if (!language) return
    try {
      return syntax()?.highlight(props.children, language)
    } catch {
      return undefined
    }
  })

  const [feedback, setFeedback] = createSignal<{ source: string; message: string }>()
  const status = () => {
    const result = feedback()
    return result?.source === props.children ? result?.message : undefined
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  let request = 0
  onCleanup(() => {
    request++
    clearTimeout(timer)
  })
  async function copy() {
    const source = props.children
    const id = ++request
    let message = 'Copied'
    try {
      await navigator.clipboard.writeText(source)
    } catch {
      if (id !== request || props.children !== source) return
      const selection = code.ownerDocument.getSelection()
      selection?.selectAllChildren(code)
      message = selection ? 'Selected' : 'Copy failed'
    }
    if (id !== request || props.children !== source) return
    clearTimeout(timer)
    setFeedback({ source, message })
    timer = setTimeout(() => setFeedback(undefined), 1800)
  }

  return (
    <div {...stylex.attrs(styles.root, props.xstyle)}>
      {props.title || props.language || props.copyable !== false ? (
        <div {...stylex.attrs(styles.header)}>
          <span title={props.title || props.language} {...stylex.attrs(styles.label)}>
            {props.title || props.language || 'Code'}
          </span>
          {props.copyable !== false ? (
            <>
              <span role="status" {...stylex.attrs(styles.status)}>
                {status()}
              </span>
              <Tooltip text="Copy to clipboard" disabled={!!status() || !props.children}>
                {(id) => (
                  <IconButton
                    size="sm"
                    icon={status() === 'Copied' ? 'check' : 'copy'}
                    label="Copy code"
                    aria-describedby={id}
                    disabled={!props.children}
                    onClick={copy}
                  />
                )}
              </Tooltip>
            </>
          ) : null}
        </div>
      ) : null}
      <pre
        ref={pre}
        role="region"
        aria-label={props.title || props.language || 'Code'}
        tabindex={scrollable() ? 0 : undefined}
        dir="ltr"
        {...stylex.attrs(typography.code, control.focus, styles.pre)}
      >
        <code ref={code} {...stylex.attrs(styles.code, props.wrap && styles.wrap)}>
          {tokens()?.length ? (
            <For each={tokens()}>
              {(token) => (
                <span data-token={token.kind} {...stylex.attrs(styles[token.kind])}>
                  {token.text}
                </span>
              )}
            </For>
          ) : (
            props.children
          )}
        </code>
      </pre>
    </div>
  )
}
