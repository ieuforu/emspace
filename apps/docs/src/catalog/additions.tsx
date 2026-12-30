import { createSignal } from 'solid-js'
import { Card, ContextMenu, Field, Icon, MultiSelect, Resizable, Text } from 'emspace'
import { demo, example, flag } from './spec'

const topics = ['Design', 'Product', 'Research', 'Writing', 'Engineering'].map((label) => ({
  label,
  value: label.toLowerCase(),
}))
export const additions = {
  MultiSelect: demo(
    { maxSelected: { start: 3, min: 2, max: 5 }, clearable: false, disabled: false },
    (p) => {
      const [selected, setSelected] = createSignal(['design', 'product'])
      return (
        <div class="cat-narrow">
          <Field
            label="Topics"
            disabled={p().disabled}
            detail={selected().length + ' / ' + p().maxSelected}
          >
            {(attrs) => (
              <MultiSelect
                {...attrs}
                label="Topics"
                name="topics"
                options={topics}
                value={selected()}
                onValueChange={setSelected}
                maxSelected={p().maxSelected}
                clearable={p().clearable}
                placeholder="Add topic…"
              />
            )}
          </Field>
        </div>
      )
    },
    (p) =>
      example(
        `<Field label="Topics" detail={selected().length + " / ${p.maxSelected}"}${flag('disabled', p.disabled)}>
  {attrs => <MultiSelect {...attrs} label="Topics" name="topics"
    options={topics} value={selected()} onValueChange={setSelected}
    placeholder="Add topic…" maxSelected={${p.maxSelected}}${flag('clearable', p.clearable)} />}
</Field>`,
        `const [selected, setSelected] = createSignal(["design", "product"])
const topics = ["Design", "Product", "Research", "Writing", "Engineering"]
  .map(label => ({ label, value: label.toLowerCase() }))`,
      ),
    'Pass an array of unique values. The limit blocks new selections and still allows removal. A form submits each selected value under the same name. Use clearable to remove all tags in a single action. Localize the search hint, empty message and button names with placeholder, empty, triggerLabel, removeLabel and clearLabel. The callback receives the visible option label.',
    'Type to filter. Use the arrows and Enter to toggle a result, or Backspace in the empty input to remove a tag.',
  ),
  ContextMenu: demo(
    { label: ['File actions', 'Document actions'], disabled: false },
    (p) => {
      const [star, setStar] = createSignal(false)
      const [folder, setFolder] = createSignal('Inbox')
      return (
        <div class="cat-center">
          <ContextMenu
            label={p().label}
            disabled={p().disabled}
            items={[
              { label: star() ? 'Remove star' : 'Add star', onSelect: () => setStar(!star()) },
              {
                label: 'Move to',
                items: ['Inbox', 'Archive'].map((label) => ({
                  label,
                  onSelect: () => setFolder(label),
                })),
              },
            ]}
          >
            <Card pad tone="raised">
              <div class="cat-row">
                <Icon name={star() ? 'star' : 'folder'} filled={star()} size={18} />
                <Text strong>Field notes</Text>
              </div>
            </Card>
          </ContextMenu>
          <Text tone="muted" size="sm" role="status">
            {folder()}
            {star() ? ' · Starred' : ''}
          </Text>
        </div>
      )
    },
    (p) =>
      example(
        `<>
  <ContextMenu label="${p.label}"${flag('disabled', p.disabled)} items={[
    { label: star() ? "Remove star" : "Add star", onSelect: () => setStar(!star()) },
    { label: "Move to", items: ["Inbox", "Archive"].map(label =>
      ({ label, onSelect: () => setFolder(label) })) },
  ]}>
    <Card pad tone="raised">
      <Icon name={star() ? "star" : "folder"} filled={star()} size={18} />
      <Text strong>Field notes</Text>
    </Card>
  </ContextMenu>
  <Text role="status">{folder()}{star() ? " · Starred" : ""}</Text>
</>`,
        `const [star, setStar] = createSignal(false)
const [folder, setFolder] = createSignal("Inbox")`,
      ),
    'Right-click or long-press Field notes to act on this document. The adjacent button opens the same menu with a single tap.',
    'Focus the document and press Shift+F10. Right opens a submenu. Escape returns one level.',
  ),
  Resizable: demo(
    {
      orientation: ['auto', 'horizontal', 'vertical'],
      snapToCenter: false,
      collapsible: true,
      disabled: false,
    },
    (p) => {
      return (
        <div class="cat-wide">
          <Resizable
            label="Resize notes"
            orientation={p().orientation}
            snapToCenter={p().snapToCenter}
            collapsible={p().collapsible}
            disabled={p().disabled}
            first={
              <div class="cat-pane">
                <Text tone="muted" size="sm">
                  Notebook
                </Text>
                <Text strong>Field notes</Text>
                <Text tone="muted">Interviews</Text>
                <Text tone="muted">Ideas</Text>
              </div>
            }
            second={
              <div class="cat-pane">
                <Text tone="muted" size="sm">
                  Monday, 9:30
                </Text>
                <Text strong>Field notes</Text>
                <Text>Make the reading pane wider to compare line lengths.</Text>
              </div>
            }
          />
        </div>
      )
    },
    (p) =>
      example(`<Resizable label="Resize notes" orientation="${p.orientation}"${flag('snapToCenter', p.snapToCenter)}${flag('collapsible', p.collapsible)}${flag('disabled', p.disabled)}
  first={<div style={{padding:"1rem"}}><Text strong>Field notes</Text></div>}
  second={<div style={{padding:"1rem"}}><Text>Make the reading pane wider to compare line lengths.</Text></div>}
/>`),
    'Drag the divider to redistribute space. Turn on Snap to center to split the panes evenly when you release near the midpoint. Auto stacks the panes below 14rem of available width. Sizes are percentages. Use minSize for both panes and onSizeChange to track the first pane.',
    'Focus the divider and use the arrow keys. Hold Shift for larger steps. Enter toggles the first pane when collapsible.',
  ),
}
