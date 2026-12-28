import { createSignal, Show } from 'solid-js'
import { ThemeComparison } from '../recipes/ThemeComparison'
import { Title } from '@solidjs/meta'
import { Recipes } from '../recipes/Recipes'
import { paths } from '../router'
import { Icon } from 'emspace'
export default function Examples() {
  const [comparing, setComparing] = createSignal(false)
  return (
    <main class="ds-doc ds-frame">
      <Title>Examples · Emspace</Title>
      <div class="ds-bar">
        <div class="ds-heading">
          <h1>Examples</h1>
          <p>One library across five products. Each example sets its own theme.</p>
        </div>
        <div class="ds-inline example-actions">
          <button
            type="button"
            class="ds-button"
            aria-expanded={comparing() ? 'true' : 'false'}
            onClick={() => setComparing((v) => !v)}
          >
            <Icon name="layers" size={16} /> Compare themes
          </button>
          <a href={paths.projects()} class="ds-button">
            Projects <Icon name="arrowRight" size={16} />
          </a>
        </div>
      </div>
      <Show when={comparing()}>
        <ThemeComparison />
      </Show>
      <Recipes />
    </main>
  )
}
