import { createEffect, createSignal, For } from 'solid-js'
import { Button, Checkbox, Icon, Switch, createSpring, motionScale } from 'emspace'
import { springStep } from '#ui/spring'
import { motion } from '#ui/tokens.stylex'
import * as stylex from '@stylexjs/stylex'
import { LayoutTransitions } from './LayoutTransitions'
import './motion.css'

const curves = [
  { name: 'Standard', type: 'standard', path: 'M1 31 C29.8 31 15.4 1 73 1', use: 'State change' },
  { name: 'Ease out', type: 'ease', path: 'M1 31 C15.4 7 15.4 1 73 1', use: 'Enter' },
  { name: 'Ease in', type: 'exit', path: 'M1 31 C29.8 31 73 1 73 1', use: 'Exit' },
] as const
const easing = stylex.create({
  standard: { transitionTimingFunction: motion.standard },
  ease: { transitionTimingFunction: motion.ease },
  exit: { transitionTimingFunction: motion.exit },
})
const springs = [
  { name: 'Bouncy', damping: 18 },
  { name: 'Balanced', damping: 32 },
  { name: 'Critical', damping: 40 },
].map((item) => ({
  ...item,
  // Sample the first 540 ms, with room above the target line for overshoot.
  path: Array.from({ length: 73 }, (_, i) => {
    const { displacement } = springStep(-1, 0, i * 0.0075, item.damping)
    return (i ? 'L' : 'M') + (1 + i) + ' ' + (7 - displacement * 24).toFixed(2)
  }).join(' '),
}))

function Curve(props: { path: string; spring?: boolean }) {
  return (
    <svg
      viewBox="0 0 74 32"
      width="60"
      height="26"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <path d={props.spring ? 'M1 7H73' : 'M1 31L73 1'} stroke-dasharray="2 3" opacity=".45" />
      <path d={props.path} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  )
}

function springTrack(damping: number, target: () => boolean, slow: () => boolean) {
  // The keyed row owns one spring throughout rate changes and reversals.
  const progress = createSpring(() => (target() ? 1 : 0), {
    damping,
    playbackRate: () => (slow() ? 0.2 : 1),
  })
  return (
    <div class="mt-track" data-spring="" aria-hidden="true">
      <i style={{ '--mt-progress': String(progress()) }} />
    </div>
  )
}

export function Motion() {
  const [end, setEnd] = createSignal(false)
  const [slow, setSlow] = createSignal(false)
  const [starred, setStarred] = createSignal(false)
  const [pinned, setPinned] = createSignal(false)
  const [checked, setChecked] = createSignal(false)
  const [enabled, setEnabled] = createSignal(false)
  function run() {
    const next = !end()
    setEnd(next)
    setStarred(next)
    setPinned(next)
    setChecked(next)
    setEnabled(next)
  }
  let grid!: HTMLDivElement
  // CSS duration changes affect the next transition. Retime any in flight too.
  createEffect(slow, (enabled, previous) => {
    if (previous === undefined) return
    // Include transitions on native controls and their pseudo-elements.
    for (const animation of grid.getAnimations({ subtree: true })) {
      animation.updatePlaybackRate(animation.playbackRate * (enabled ? 0.2 : 5))
    }
  })
  return (
    <div class="mt" style={{ '--mt-speed': slow() ? '5' : '1' }}>
      <div class="mt-tools">
        <Button onClick={run}>
          <Icon name="play" size={16} />
          Run motion
        </Button>
        <label class="mt-rate">
          <Switch checked={slow()} onChange={(e) => setSlow(e.currentTarget.checked)} />
          Slow motion<span aria-hidden="true">0.2×</span>
        </label>
        <span class="mt-reduced">Reduced motion is on. Changes appear instantly.</span>
      </div>
      <div
        class="mt-grid"
        ref={(node) => {
          grid = node
        }}
      >
        <div role="group" aria-label="Component feedback" class="mt-samples">
          <div>
            <Button
              tone="secondary"
              aria-pressed={starred() ? 'true' : 'false'}
              onClick={() => setStarred((v) => !v)}
            >
              <Icon name="star" size={16} filled={starred()} /> Star
            </Button>
            <small>
              Press <span>{motionScale.press} ms</span>
            </small>
          </div>
          <div>
            <label>
              <Checkbox checked={checked()} onChange={(e) => setChecked(e.currentTarget.checked)} />
              Select
            </label>
            <small>
              Feedback <span>{motionScale.feedback} ms</span>
            </small>
          </div>
          <div>
            <label>
              <Switch checked={enabled()} onChange={(e) => setEnabled(e.currentTarget.checked)} />
              Sync
            </label>
            <small>
              Move <span>{motionScale.move} ms</span>
            </small>
          </div>
        </div>
        <section class="mt-length">
          <h2>
            Duration<small>Ease out</small>
          </h2>
          <For each={Object.entries(motionScale)}>
            {([name, time]) => (
              <div class="mt-row">
                <span>{name}</span>
                <div class="mt-track" aria-hidden="true">
                  <i
                    data-end={end() ? '' : undefined}
                    style={{ '--mt-time': 'var(--ui-' + name + ')' }}
                    {...stylex.attrs(easing.ease)}
                  />
                </div>
                <code>{time} ms</code>
              </div>
            )}
          </For>
        </section>
        <section>
          <h2>
            Easing<small>{motionScale.move} ms</small>
          </h2>
          <For each={curves}>
            {(item) => (
              <div class="mt-row">
                <div>
                  {item.name}
                  <small>{item.use}</small>
                </div>
                <div class="mt-track" aria-hidden="true">
                  <i data-end={end() ? '' : undefined} {...stylex.attrs(easing[item.type])} />
                </div>
                <Curve path={item.path} />
              </div>
            )}
          </For>
        </section>
        <section>
          <h2>
            Spring<small>Stiffness 400</small>
          </h2>
          <For each={springs}>
            {(item) => (
              <div class="mt-row">
                <div>
                  {item.name}
                  <small>Damping {item.damping}</small>
                </div>
                {springTrack(item.damping, end, slow)}
                <Curve path={item.path} spring />
              </div>
            )}
          </For>
        </section>
        <LayoutTransitions pinned={pinned()} toggle={() => setPinned((v) => !v)} />
      </div>
    </div>
  )
}
