import { createSignal, createUniqueId, For } from 'solid-js'
import { Accordion, Button, Icon, IconButton, Tabs, Text } from 'emspace'
import { demo, example, flag, sizes, tones } from './spec'

export const actions = {
  Button: demo(
    { tone: tones, size: sizes, icon: true, loading: false, disabled: false },
    (p) => {
      const [following, setFollowing] = createSignal(false)
      return (
        <Button
          tone={p().tone}
          size={p().size}
          loading={p().loading}
          disabled={p().disabled}
          aria-pressed={following() ? 'true' : 'false'}
          onClick={() => setFollowing((v) => !v)}
        >
          <span style={{ display: 'grid', gap: 'inherit' }}>
            <For each={[false, true]}>
              {(active) => (
                <span
                  style={{
                    'grid-area': '1 / 1',
                    'justify-self': 'center',
                    display: 'inline-flex',
                    'align-items': 'center',
                    gap: 'inherit',
                    visibility: following() === active ? 'visible' : 'hidden',
                  }}
                >
                  {p().icon && <Icon name={active ? 'check' : 'plus'} size={16} />}
                  {active ? 'Following' : 'Follow'}
                </span>
              )}
            </For>
          </span>
        </Button>
      )
    },
    (p) =>
      example(
        `<Button
  tone="${p.tone}"
  size="${p.size}"${flag('loading', p.loading)}${flag('disabled', p.disabled)}
  aria-pressed={following() ? "true" : "false"}
  onClick={() => setFollowing(v => !v)}
>
  <span style={{ display: "grid", gap: "inherit" }}>
    <For each={[false, true]}>{active => (
      <span style={{
        "grid-area": "1 / 1", "justify-self": "center",
        display: "inline-flex", "align-items": "center", gap: "inherit",
        visibility: following() === active ? "visible" : "hidden"
      }}>${p.icon ? '\n        <Icon name={active ? "check" : "plus"} size={16} />' : ''}
        {active ? "Following" : "Follow"}
      </span>
    )}</For>
  </span>
</Button>`,
        'const [following, setFollowing] = createSignal(false)',
      ),
    'Reserve primary for the main action. Use secondary for an alternative, or ghost for a quieter action in a toolbar. Set loading during a request to keep the label width and block repeat clicks. The default type is button. Set type="submit" to send a form.',
    'Enter or Space activates a focused button.',
  ),
  IconButton: demo(
    { tone: ['secondary', 'ghost', 'primary'], size: sizes, loading: false, disabled: false },
    (p) => {
      const [saved, setSaved] = createSignal(false)
      return (
        <IconButton
          icon={saved() ? 'check' : 'star'}
          label="Favorite"
          aria-pressed={saved() ? 'true' : 'false'}
          tone={p().tone}
          size={p().size}
          loading={p().loading}
          disabled={p().disabled}
          onClick={() => setSaved((v) => !v)}
        />
      )
    },
    (p) =>
      example(
        `<IconButton
  icon={saved() ? "check" : "star"}
  label="Favorite"
  tone="${p.tone}"
  size="${p.size}"${flag('loading', p.loading)}${flag('disabled', p.disabled)}
  aria-pressed={saved() ? "true" : "false"}
  onClick={() => setSaved(v => !v)}
/>`,
        'const [saved, setSaved] = createSignal(false)',
      ),
    'The label becomes the button’s accessible name. Use a stable name and aria-pressed for a toggle so its current state is announced separately.',
    'Tab moves focus to the button. Press Enter or Space to toggle.',
  ),
}

const views = [
  { value: 'files', label: 'Files', body: '12 files synced just now.' },
  { value: 'shared', label: 'Shared', body: '3 files shared with your team.' },
  { value: 'trash', label: 'Trash', body: 'Deleted files stay here for 30 days.' },
]
const panels = views.map((item) => ({
  ...item,
  panel: () => (
    <p>
      <Text tone="muted">{item.body}</Text>
    </p>
  ),
}))

export const navigation = {
  Accordion: demo(
    { exclusive: true },
    (p) => {
      const id = createUniqueId()
      return (
        <div class="cat-wide">
          <Accordion summary="Who can view this file?" name={p().exclusive ? id : undefined}>
            Anyone with the link can view the file.
          </Accordion>
          <Accordion summary="Can I revoke access?" name={p().exclusive ? id : undefined}>
            Turn off link sharing to remove public access.
          </Accordion>
        </div>
      )
    },
    (p) => {
      const name = p.exclusive ? ' name="sharing"' : ''
      return example(`<>
  <Accordion summary="Who can view this file?"${name}>
    Anyone with the link can view the file.
  </Accordion>
  <Accordion summary="Can I revoke access?"${name}>
    Turn off link sharing to remove public access.
  </Accordion>
</>`)
    },
    'Give related sections the same name to allow only one open at a time. Omit name to let people compare multiple answers. Use a distinct name for each group on the page.',
    'Tab moves between summaries. Enter or Space expands or collapses the focused section.',
  ),
  Tabs: demo(
    { variant: ['line', 'compact'], lazy: false, disableShared: false },
    (p) => {
      const items = panels.map((item) => ({
        ...item,
        get disabled() {
          return item.value === 'shared' && p().disableShared
        },
      }))
      return (
        <div class="cat-wide">
          <Tabs label="Library" items={items} variant={p().variant} lazy={p().lazy} />
        </div>
      )
    },
    (p) =>
      example(
        `<Tabs
  label="Library"
  items={items}
  variant="${p.variant}"${flag('lazy', p.lazy)}
/>`,
        `const items = [
${views
  .map(
    (item) => `  {
    value: "${item.value}",
    label: "${item.label}",${p.disableShared && item.value === 'shared' ? '\n    disabled: true,' : ''}
    panel: () => <p>${item.body}</p>,
  },`,
  )
  .join('\n')}
]`,
      ),
    'Give each tab a unique value and return its content from panel. Set disabled on an individual item to keep it visible but unavailable. Use lazy to defer mounting until first visit. To control the selection, pass value and onValueChange together.',
    'Left and Right skip disabled tabs and follow the reading direction. Home and End select the first and last available tabs.',
  ),
}
