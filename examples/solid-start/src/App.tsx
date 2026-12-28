import { createSignal } from 'solid-js'
import { Button, Command, Text } from 'emspace'
import 'emspace/styles.css'

const workspaces = [
  { value: 'Personal', label: 'Personal' },
  { value: 'Studio', label: 'Studio' },
]

export default function App() {
  const [workspace, setWorkspace] = createSignal('Personal')
  const [open, setOpen] = createSignal(false)
  return (
    <main data-accent="blue" style={{ margin: '18vh auto', 'max-width': '24rem', padding: '1rem' }}>
      <Text tone="muted">Current workspace</Text>
      <h1>
        <Text variant="display-sm">{workspace()}</Text>
      </h1>
      <Button onClick={() => setOpen(true)}>Switch workspace</Button>
      <Command
        title="Choose a workspace"
        open={open()}
        onClose={() => setOpen(false)}
        options={workspaces}
        onSelect={setWorkspace}
      />
    </main>
  )
}
