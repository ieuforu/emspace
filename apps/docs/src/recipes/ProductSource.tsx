import { catalog } from '../catalog/directory'
import * as stylex from '@stylexjs/stylex'
import { createSignal, For, Show } from 'solid-js'
import { Button, Dialog } from 'emspace'
import { SourceFiles, type SourceFile } from '../studio/SourceFiles'
import { componentLink } from '../studio/links'
import type { Product } from './products'

const styles = stylex.create({ dialog: { width: 'min(48rem, calc(100% - 1.5rem))' } })
export function ProductSource(props: { product: Product }) {
  const [open, setOpen] = createSignal(false)
  const [files, setFiles] = createSignal<SourceFile[]>()
  const [failed, setFailed] = createSignal(false)
  async function load() {
    setOpen(true)
    setFiles(undefined)
    setFailed(false)
    try {
      const { productFiles } = await import('./productFiles')
      setFiles(productFiles(props.product))
    } catch {
      setFailed(true)
    }
  }
  return (
    <>
      <button type="button" class="ds-button" aria-haspopup="dialog" onClick={load}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.4"
          aria-hidden="true"
        >
          <path d="M5 4 1 8l4 4m6-8 4 4-4 4M9 2 7 14" />
        </svg>{' '}
        View source
      </button>
      <Dialog
        title={props.product.label + ' source'}
        open={open()}
        onClose={() => setOpen(false)}
        xstyle={styles.dialog}
      >
        <Show
          when={files()}
          keyed
          fallback={
            failed() ? (
              <Button onClick={load}>Retry loading source</Button>
            ) : (
              <p role="status">Loading source…</p>
            )
          }
        >
          {(items) => (
            <>
              <p class="recipe-instructions">
                Extract the files together in a Solid 2 + Vite project with Emspace installed.
                Render the default export from <code>Example.tsx</code>.
              </p>
              <div class="recipe-links">
                Components{' '}
                <For
                  each={catalog.filter((item) =>
                    new RegExp('<' + item.name + '\\b').test(items[0].source),
                  )}
                >
                  {({ name }) => (
                    <a class="ds-anchor" href={componentLink(name)}>
                      {name}
                    </a>
                  )}
                </For>
              </div>
              <SourceFiles name={props.product.value} files={items} label="Example source" />
            </>
          )}
        </Show>
      </Dialog>
    </>
  )
}
