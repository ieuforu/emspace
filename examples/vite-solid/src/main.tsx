import { render } from '@solidjs/web'
import { createSignal } from 'solid-js'
import { Button, cssTokens } from 'emspace'
import 'emspace/styles.css'

function App() {
  const [dark, setDark] = createSignal(false)
  return (
    <main
      data-scheme={dark() ? 'dark' : 'light'}
      data-accent="jade"
      style={{
        display: 'grid',
        'place-items': 'center',
        'min-height': '100dvh',
        background: cssTokens.color.page,
      }}
    >
      <Button onClick={() => setDark((value) => !value)}>
        {dark() ? 'Use light mode' : 'Use dark mode'}
      </Button>
    </main>
  )
}

render(() => <App />, document.getElementById('app')!)
