import { Patterns } from '../examples/Patterns'
import { Page } from '../studio/Page'
export default function PatternsPage() {
  return (
    <Page
      title="Patterns"
      description="Create a note, filter by topic and preview your edits. Changes stay in this preview."
    >
      <Patterns />
    </Page>
  )
}
