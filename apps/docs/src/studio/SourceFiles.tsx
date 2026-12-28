import { createSignal, For, Show } from 'solid-js'
import { Button, Icon, Select } from 'emspace'
import { createClipboard } from './theme'
import './SourceFiles.css'

export type SourceFile = { name: string; source: string }

export function SourceFiles(props: { files: SourceFile[]; name: string; label: string }) {
  const [selected, setSelected] = createSignal(0)
  const [state, setState] = createSignal<'idle' | 'busy' | 'error'>('idle')
  const { Feedback, copy } = createClipboard()
  const file = () => props.files[selected()]
  async function download() {
    if (state() === 'busy') return
    setState('busy')
    try {
      const { zipSync, strToU8 } = await import('fflate')
      const data = zipSync(Object.fromEntries(props.files.map((f) => [f.name, strToU8(f.source)])))
      const link = document.createElement('a')
      link.download = 'emspace-' + props.name + '.zip'
      link.href = URL.createObjectURL(new Blob([new Uint8Array(data)], { type: 'application/zip' }))
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
      setState('idle')
    } catch {
      setState('error')
    }
  }
  return (
    <div class="source-files">
      <div class="source-actions">
        <Select
          aria-label="Source file"
          value={String(selected())}
          onChange={(event) => setSelected(event.currentTarget.selectedIndex)}
        >
          <For each={props.files}>
            {(item, index) => <option value={index()}>{item.name}</option>}
          </For>
        </Select>
        <Button tone="secondary" onClick={() => copy(file().source)}>
          <Icon name="copy" size={16} /> Copy code
        </Button>
        <Button onClick={download} disabled={state() === 'busy'}>
          {state() === 'busy' ? 'Packing…' : 'Download ZIP'}
        </Button>
      </div>
      <Show when={state() === 'error'}>
        <p role="alert">Download failed. Try again or copy the files individually.</p>
      </Show>
      <Show when={file()} keyed>
        {(item) => (
          <pre aria-label={props.label} tabindex={0}>
            <code>{item.source}</code>
          </pre>
        )}
      </Show>
      <Feedback />
    </div>
  )
}
