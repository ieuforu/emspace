import { createSignal, For, onCleanup, onSettled } from 'solid-js'
import { Alert, Badge, Button, Icon, Menu, Switch, Tooltip, TooltipGroup } from 'emspace'
import { componentLink } from '../studio/links'
import { Adjustment, Sample } from './CraftParts'
import './craft.css'
import { CraftButtons } from './CraftButtons'
import { CraftDrag } from './CraftDrag'
import { CraftType } from './CraftType'
import { CraftWrap } from './CraftWrap'

// Both frames crop the same coastal print. Only the inner radius differs.
function Coast() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" fill="currentColor">
      <path fill="#ffd188" d="M0 0h160v160H0z" />
      <circle cx="103" cy="52" r="24" fill="#fff8da" />
      <path
        fill="#efa160"
        d="M0 61l12-6 9-1 11-5 9 2 3 3 14 4 9 5 13-1 17 6 8-4 17-4 6-4 15-2 17-9v41H0Z"
      />
      <path
        fill="#bd644a"
        d="M0 50l9 4 5 6 11 3 14 7 12 1 6 5 8 1 13 7H0zm160 9-13 5-9 5-11 1-6 4-7 1-9 5-13 4h68z"
      />
      <path fill="#ffb454" d="M0 83h160v77H0z" />
      <path
        fill="#2c6094"
        d="M0 93l12 1 48-3-14-2 19-2H0zm160-5-39 2 19 2-24 3-7 4-27 1-23-3L0 98v62h160z"
      />
      <path
        fill="#ffca73"
        d="M160 96l-33 2 17 1-53 4H36l51 3-6 2 37-1-9-2 29-3-7-1 29-2zM85 113l37-3-11 3 6 1-41 1zm-21 7 42-2-13 2 6 1-36 2zm-31 10 52-3-16 4z"
      />
      <path
        fill="#fff4c5"
        d="M87 83h32l-16 2 8 1-21 1 10 2-12 2h24l-14-1 16-2-7-1 6-1-4-1zm-9 13 34-2-15 3zm14 7 15-1-6 2z"
      />
      <g fill="#142f55">
        <path d="M0 75l12 3 8-2 14 5 2 4 13 2 17 8-17 2-8 7-19 4-22 10zm160 20-8 6-6 7-19 3-6 10-22 3-10 10-13 2-12 8-23 1-23 8L0 156v4h160z" />
        <path d="M0 116l12-5 8 1 4 3 18 1 24-8-21 11-29 7-16 10zM28 80l3-24h6l3 29zM29 55h10v3H29zM30 50h8v5h-8zM28 50l6-5 6 5z" />
        <path d="M0 67l2-27 2 28 4-18 3 21 4-12 4 16 5-5 4 9L0 85z" />
      </g>
      <path stroke="#142f55" fill="none" d="M34 47v-6m19 0q4-2 6 2 1-5 6-5m2-6q3-2 5 1 1-3 4-3" />
      <path fill="#fff4c5" d="M32 51h4v3h-4zm-1 8h4v7h-5zm-1 12h5v8l-6-1z" />
    </svg>
  )
}

function Corners() {
  const [inset, setInset] = createSignal(12)
  const [outer, setOuter] = createSignal(36)
  const [art, setArt] = createSignal(true)
  return (
    <section class="cr-study" aria-labelledby="cr-corners">
      <div class="cr-info">
        <h2 id="cr-corners">Nested corners</h2>
        <p>
          Follow the gap around each bend. Subtracting the inset from the outer radius keeps the two
          curves the same distance apart.
        </p>
        <Adjustment label="Outer radius" min={16} max={44} value={outer()} update={setOuter} />
        <Adjustment label="Inset" min={2} max={16} value={inset()} update={setInset} />
        <label class="cr-switch">
          <Switch checked={art()} onChange={(e) => setArt(e.currentTarget.checked)} />
          Show artwork
        </label>
      </div>
      <div class="cr-pair">
        <For each={['Equal radii', 'Concentric']}>
          {(label) => {
            const inner = () => (label === 'Concentric' ? outer() - inset() : outer())
            return (
              <Sample label={label} detail={'Inner ' + inner() + ' px'}>
                <div
                  class="cr-frame"
                  style={{ padding: inset() + 'px', 'border-radius': outer() + 'px' }}
                >
                  <div style={{ 'border-radius': inner() + 'px' }}>{art() ? <Coast /> : null}</div>
                </div>
              </Sample>
            )
          }}
        </For>
      </div>
    </section>
  )
}

function Play(props: { offset: number; guides: boolean; small?: boolean }) {
  return (
    <svg class={props.small ? 'cr-small' : 'cr-large'} viewBox="-3 -3 30 30" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="var(--ui-accent)" />
      {/* The library path spans x=6…20, so its bounding box is centered at 13. */}
      <g
        color="var(--ui-on-accent)"
        transform={'translate(' + (12 + props.offset) + ' 12) scale(.75) translate(-13 -12)'}
      >
        <Icon name="play" size={24} filled weight="regular" />
      </g>
      {props.guides ? (
        <path
          d="M-3 12h30M12-3v30"
          stroke="var(--cr-guide)"
          stroke-dasharray="3 3"
          vector-effect="non-scaling-stroke"
        />
      ) : null}
    </svg>
  )
}

function Alignment() {
  const [offset, setOffset] = createSignal(1)
  const [guides, setGuides] = createSignal(true)
  return (
    <section class="cr-study" aria-labelledby="cr-optical">
      <div class="cr-info">
        <h2 id="cr-optical">Optical centering</h2>
        <p>
          A triangle carries more weight on its flat side. Move it to the right, hide the guides and
          compare the small icons at 24 px.
        </p>
        <Adjustment
          label="Horizontal offset"
          min={-1}
          max={3}
          step={0.25}
          value={offset()}
          update={setOffset}
        />
        <label class="cr-switch">
          <Switch checked={guides()} onChange={(e) => setGuides(e.currentTarget.checked)} />
          Center guides
        </label>
      </div>
      <div class="cr-pair">
        <For each={['Geometric', 'Adjusted']}>
          {(label) => {
            const shift = () => (label === 'Geometric' ? 0 : offset())
            return (
              <Sample label={label} detail={(shift() > 0 ? '+' : '') + shift() + ' px'}>
                <Play offset={shift()} guides={guides()} />
                <Play offset={shift()} guides={false} small />
              </Sample>
            )
          }}
        </For>
      </div>
    </section>
  )
}

const formats = [
  { name: 'Bold', letter: 'B', hint: 'Toggle bold' },
  { name: 'Italic', letter: 'I', hint: 'Toggle italic' },
  { name: 'Underline', letter: 'U', hint: 'Toggle underline' },
]

function FormatBar() {
  const [styles, setStyles] = createSignal<string[]>([])
  return (
    <>
      <div class="cr-tools" data-ui-button-row="">
        <For each={formats}>
          {(item) => {
            const active = () => styles().includes(item.name)
            return (
              <Tooltip text={item.hint}>
                {(id) => (
                  <Button
                    tone="ghost"
                    aria-label={item.name}
                    aria-describedby={id}
                    aria-pressed={active() ? 'true' : 'false'}
                    onClick={() =>
                      setStyles((prev) =>
                        prev.includes(item.name)
                          ? prev.filter((s) => s !== item.name)
                          : [...prev, item.name],
                      )
                    }
                  >
                    <span class={'cr-' + item.name}>{item.letter}</span>
                  </Button>
                )}
              </Tooltip>
            )
          }}
        </For>
      </div>
      <span class={['cr-text', styles().map((s) => 'cr-' + s)]}>Coastal light</span>
    </>
  )
}

function Timing() {
  const [targets, setTargets] = createSignal(false)
  return (
    <section class="cr-study" aria-labelledby="cr-timing">
      <div class="cr-info">
        <h2 id="cr-timing">Tooltip timing</h2>
        <p>
          Hover over Bold until its hint appears, then slide across the row. With TooltipGroup, only
          the first hint waits. Tab to any button for an instant hint.
        </p>
        <p>Click in the gap between two letters. Each button takes half the gap.</p>
        <label class="cr-switch">
          <Switch checked={targets()} onChange={(e) => setTargets(e.currentTarget.checked)} />
          Show hit areas
        </label>
        <a href={componentLink('Tooltip')} class="ds-anchor">
          Tooltip docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-timing" data-targets={targets() ? 'on' : 'off'}>
        <Sample label="Independent" detail="300 ms each">
          <FormatBar />
        </Sample>
        <Sample label="Grouped" detail="300 ms once">
          <TooltipGroup>
            <FormatBar />
          </TooltipGroup>
        </Sample>
      </div>
    </section>
  )
}

function FileMenu() {
  const [folder, setFolder] = createSignal('Inbox')
  const destination = (label: string) => ({ label, onSelect: () => setFolder(label) })
  const items = [
    { label: 'Projects', items: [destination('Studio'), destination('Travel')] },
    destination('Archive'),
    destination('Inbox'),
  ]
  return (
    <>
      <div class="cr-file">
        <Coast />
        <span role="status">Coast.jpg · {folder()}</span>
      </div>
      <Menu label="Move to" items={items} />
    </>
  )
}

function MenuDirection() {
  const [magnify, setMagnify] = createSignal(false)
  return (
    <section class="cr-study" aria-labelledby="cr-menu">
      <div class="cr-info">
        <h2 id="cr-menu">Menu direction</h2>
        <p>
          Open Move to, then Projects. The first menu always moves down. The second moves away from
          the item that opened it, even when it flips near an edge.
        </p>
        <p>Watch the 3 px movement at 4× distance and ¼ speed.</p>
        <label class="cr-switch">
          <Switch checked={magnify()} onChange={(e) => setMagnify(e.currentTarget.checked)} />
          Magnify motion
        </label>
        <a href={componentLink('Menu')} class="ds-anchor">
          Menu docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-menus" data-magnify={magnify() ? 'on' : 'off'}>
        <Sample label="Fixed" detail="Down">
          <FileMenu />
        </Sample>
        <Sample label="Directional" detail="From trigger">
          <FileMenu />
        </Sample>
      </div>
    </section>
  )
}

function SwitchReversal() {
  const [checked, setChecked] = createSignal(false)
  const [traces, setTraces] = createSignal(['4,54 196,54', '4,54 196,54'])
  const [turn, setTurn] = createSignal<number>()
  const inputs: HTMLInputElement[] = []
  let frame: number | undefined
  let start = 0
  let reverse = false
  const span = 1400
  const x = (elapsed: number) => 4 + (elapsed / span) * 192

  // Sample the two rendered thumbs so the diagram follows manual input too.
  function sample(now: number) {
    const elapsed = Math.max(0, now - start)
    const travel = parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.875
    const positions = inputs.map((el) =>
      Math.abs(parseFloat(getComputedStyle(el, '::before').translate) / travel),
    )
    setTraces((previous) =>
      positions.map(
        (pos, i) =>
          previous[i] +
          ' ' +
          x(Math.min(elapsed, span)).toFixed(1) +
          ',' +
          (54 - pos * 46).toFixed(2),
      ),
    )
    if (reverse && elapsed >= 180) {
      reverse = false
      setTurn(x(elapsed))
      setChecked((value) => !value)
    }
    frame = elapsed < span ? requestAnimationFrame(sample) : undefined
  }
  function change(next: boolean, replay = false) {
    reverse = replay
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setChecked(next)
      return
    }
    const now = performance.now()
    if (frame === undefined || replay || now - start > span * 0.75) {
      if (frame !== undefined) cancelAnimationFrame(frame)
      start = now
      setTraces(['', ''])
      setTurn(undefined)
      frame = requestAnimationFrame(sample)
    } else {
      setTurn(x(now - start))
    }
    setChecked(next)
  }
  onCleanup(() => {
    if (frame !== undefined) cancelAnimationFrame(frame)
  })
  return (
    <section class="cr-study" aria-labelledby="cr-reversal">
      <div class="cr-info">
        <h2 id="cr-reversal">Switch reversal</h2>
        <p>
          Toggle either switch twice. Both change state right away. Watch how the second thumb slows
          down before turning back.
        </p>
        <div class="cr-replay">
          <Button tone="secondary" onClick={() => change(!checked(), true)}>
            <Icon name="play" size={16} filled /> Play reversal
          </Button>
          <p>
            Replay at ⅕ speed. The line tracks the thumb’s position. The dashed mark shows when you
            switched back.
          </p>
        </div>
        <a href={componentLink('Switch')} class="ds-anchor">
          Switch docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-reversal">
        <For each={['CSS transition', 'Spring']} keyed={false}>
          {(name, i) => (
            <Sample label={name()} detail={i === 0 ? 'Instant turn' : 'Smooth turn'}>
              <Switch
                ref={(el) => {
                  inputs[i] = el
                }}
                aria-label={name()}
                checked={checked()}
                onChange={(event) => change(event.currentTarget.checked)}
              />
              <svg class="cr-trace" viewBox="0 0 200 62" fill="none" aria-hidden="true">
                <path d="M4 8H196 M4 54H196" stroke="var(--ui-line)" />
                <line
                  x1={turn()}
                  x2={turn()}
                  y1="3"
                  y2="59"
                  stroke="currentColor"
                  stroke-dasharray="3 3"
                  opacity={turn() === undefined ? 0 : 0.65}
                />
                <polyline
                  points={traces()[i]}
                  stroke="var(--cr-guide)"
                  stroke-width="2"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                />
              </svg>
            </Sample>
          )}
        </For>
      </div>
    </section>
  )
}

function BadgeAlignment() {
  const [padding, setPadding] = createSignal(8)
  const [guides, setGuides] = createSignal(true)
  const [chinese, setChinese] = createSignal(false)
  return (
    <section class="cr-study" aria-labelledby="cr-badge">
      <div class="cr-info">
        <h2 id="cr-badge">Badge alignment</h2>
        <p>
          Follow the first letter of the status as you change the padding. With text alignment, the
          background extends into the margin and the words stay in line.
        </p>
        <Adjustment label="Badge padding" min={0} max={16} value={padding()} update={setPadding} />
        <label class="cr-switch">
          <Switch checked={guides()} onChange={(e) => setGuides(e.currentTarget.checked)} />
          Alignment guides
        </label>
        <label class="cr-switch">
          <Switch checked={chinese()} onChange={(e) => setChinese(e.currentTarget.checked)} />
          Chinese sample
        </label>
        <a href={componentLink('Badge')} class="ds-anchor">
          Badge docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-badges" style={{ '--ui-badge-padding': padding() + 'px' }}>
        <For each={['box', 'text'] as const}>
          {(align) => (
            <Sample
              label={align === 'box' ? 'Box aligned' : 'Text aligned'}
              detail={align === 'box' && padding() ? '+' + padding() + ' px' : '0 px'}
            >
              <div
                class="cr-column"
                lang={chinese() ? 'zh-CN' : 'en'}
                data-guides={guides() ? 'on' : 'off'}
              >
                <strong>{chinese() ? '海岸微光' : 'Coastal light'}</strong>
                <Badge tone="success" align={align}>
                  {chinese() ? '已发布' : 'Published'}
                </Badge>
                <span>{chinese() ? '阅读需 3 分钟' : '3 min read'}</span>
              </div>
            </Sample>
          )}
        </For>
      </div>
    </section>
  )
}

function PickerFocus() {
  return (
    <section class="cr-study" aria-labelledby="cr-focus">
      <div class="cr-info">
        <h2 id="cr-focus">Keyboard focus</h2>
        <p>
          Click each picker and choose a type. Then use Tab and Shift + Tab to move between them.
          Both keep focus after a click. The second waits for keyboard input to show the ring.
        </p>
        <a href={componentLink('Input')} class="ds-anchor">
          Input settings <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-picker">
        <For each={['Always visible', 'Keyboard only']}>
          {(mode, index) => (
            <Sample label={mode} detail={index() ? 'Tab' : 'Click + Tab'}>
              <label>
                Type
                <select aria-label={'Type · ' + mode} data-picker={index() ? '' : undefined}>
                  <option>email</option>
                  <option>text</option>
                  <option>password</option>
                  <option>search</option>
                </select>
              </label>
            </Sample>
          )}
        </For>
      </div>
    </section>
  )
}

function VisualWeight() {
  const [size, setSize] = createSignal(18)
  const [guides, setGuides] = createSignal(true)
  const [adjusted, setAdjusted] = createSignal(true)
  return (
    <section class="cr-study" aria-labelledby="cr-weight">
      <div class="cr-info">
        <h2 id="cr-weight">Visual weight</h2>
        <p>
          Compare the triangle with the circles beside it. Raising its tip and exclamation mark
          gives it more presence at the same stroke width.
        </p>
        <Adjustment label="Icon size" min={12} max={24} value={size()} update={setSize} />
        <label class="cr-switch">
          <Switch checked={guides()} onChange={(e) => setGuides(e.currentTarget.checked)} />
          Circle guides
        </label>
        <label class="cr-switch">
          <Switch checked={adjusted()} onChange={(e) => setAdjusted(e.currentTarget.checked)} />
          Adjust alert icon
        </label>
        <div class="cr-notice" data-original={adjusted() ? undefined : ''}>
          <Alert tone="warning">Storage almost full</Alert>
        </div>
        <a href={componentLink('Alert')} class="ds-anchor">
          Alert docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-pair cr-weight">
        <For each={['Original', 'Adjusted']}>
          {(label) => (
            <Sample label={label} detail={size() + ' px'}>
              <div class="cr-glyphs" data-original={label === 'Original' ? '' : undefined}>
                <div class="cr-magnifier">
                  <Icon name="warning" size={size()} />
                  {guides() ? (
                    <svg class="cr-circle-guide" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M-3 2h30M-3 22h30M-3 12h30M12-2v28" stroke-dasharray="3 4" />
                    </svg>
                  ) : null}
                </div>
                <div class="cr-status-icons">
                  <Icon name="info" size={size()} />
                  <Icon name="warning" size={size()} />
                  <Icon name="danger" size={size()} />
                </div>
              </div>
            </Sample>
          )}
        </For>
      </div>
    </section>
  )
}

export function Craft() {
  // A direct link can arrive before the lazy route has mounted its headings.
  onSettled(() => {
    const heading = document.getElementById(location.hash.slice(1))
    heading?.closest('.cr-study')?.scrollIntoView({ block: 'center' })
  })
  return (
    <div class="cr-lab">
      <Corners />
      <Alignment />
      <Timing />
      <MenuDirection />
      <SwitchReversal />
      <BadgeAlignment />
      <PickerFocus />
      <VisualWeight />
      <CraftButtons />
      <CraftType />
      <CraftDrag />
      <CraftWrap />
    </div>
  )
}
