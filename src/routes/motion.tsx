import { Motion } from '../examples/Motion'
import { Page } from '../studio/Page'
export default function MotionPage() {
  return (
    <Page
      title="Motion"
      description="Compare durations, easing curves and springs. Run again mid-motion to reverse direction."
    >
      <Motion />
    </Page>
  )
}
