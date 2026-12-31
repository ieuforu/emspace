import { createMemo, createSignal, createUniqueId, Show } from 'solid-js'
import {
  Checkbox,
  Combobox,
  DatePicker,
  DateRangePicker,
  Field,
  Icon,
  Input,
  Label,
  Radio,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  TagInput,
  Textarea,
} from 'emspace'
import { demo, example, flag } from './spec'

const inputsByType = {
  email: ['Email address', 'name@example.com'],
  text: ['Full name', 'Alex Kim'],
  password: ['Password', 'Enter a password'],
  search: ['Search', 'Search files…'],
  tel: ['Phone number', '+1 212 555 0100'],
  number: ['Seats', '12'],
  url: ['Website', 'https://example.com'],
}
const inputIcons = {
  email: 'mail',
  text: 'edit',
  password: 'edit',
  search: 'search',
  tel: 'edit',
  number: 'layers',
  url: 'externalLink',
} as const

const scales = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]
const shortcuts = [
  { label: 'January', start: '2024-01-01', end: '2024-01-31' },
  { label: 'February', start: '2024-02-01', end: '2024-02-29' },
  { label: 'March', start: '2024-03-01', end: '2024-03-31' },
]
const people = [
  { value: 'mei', label: 'Mei Chen', hint: 'Design' },
  { value: 'sam', label: 'Sam Rivers', hint: 'Product' },
  { value: 'iman', label: 'Iman Saleh', hint: 'Engineering' },
  { value: 'riku', label: 'Riku Tanaka', hint: 'Design' },
  { value: 'ada', label: 'Ada Grant', hint: 'On leave', disabled: true },
]
const peopleCode = `const people = [
${people
  .map(
    (o) =>
      `  { value: "${o.value}", label: "${o.label}", hint: "${o.hint}"${o.disabled ? ', disabled: true' : ''} },`,
  )
  .join('\n')}
]`

const switchCode = (label: string, checked: boolean, disabled: boolean) =>
  example(
    `<label>
  <Switch
    checked={checked()}${flag('disabled', disabled)}
    onChange={event => setChecked(event.currentTarget.checked)}
  />
  ${label}
</label>`,
    `const [checked, setChecked] = createSignal(${checked})`,
  )
const toggleKeys = 'Focus the control with Tab and press Space to toggle.'

export const inputs = {
  Input: demo(
    {
      type: ['email', 'text', 'password', 'search', 'tel', 'number', 'url'],
      icon: true,
      clearable: true,
      invalid: false,
      disabled: false,
    },
    (p) => (
      <div class="cat-narrow">
        <Field
          label={inputsByType[p().type][0]}
          disabled={p().disabled}
          error={p().invalid ? 'Check the format and try again.' : undefined}
        >
          {(control) => (
            <Show when={p().type} keyed>
              {(type) => {
                const [value, setValue] = createSignal('')
                return (
                  <Input
                    {...control}
                    type={type}
                    placeholder={inputsByType[type][1]}
                    startAdornment={
                      p().icon ? <Icon name={inputIcons[type]} size={16} /> : undefined
                    }
                    value={value()}
                    onInput={(event) => setValue(event.currentTarget.value)}
                    onClear={p().clearable ? () => setValue('') : undefined}
                  />
                )
              }}
            </Show>
          )}
        </Field>
      </div>
    ),
    (p) =>
      example(
        `<Field label="${inputsByType[p.type][0]}"${flag('disabled', p.disabled)}${flag('error="Check the format and try again."', p.invalid)}>
  {control => (
    <Input
      {...control}
      type="${p.type}"
      placeholder="${inputsByType[p.type][1]}"${p.icon ? `\n      startAdornment={<Icon name="${inputIcons[p.type]}" size={16} />}` : ''}
      value={value()}
      onInput={event => setValue(event.currentTarget.value)}${p.clearable ? '\n      onClear={() => setValue("")}' : ''}
    />
  )}
</Field>`,
        'const [value, setValue] = createSignal("")',
      ),
    'Use type to request the right keyboard. Keep the field label visible when adding an icon or a suffix. For a clear button, bind value and reset it in onClear. The Field connects validation errors to the input.',
  ),
  Textarea: demo(
    { rows: { min: 2, max: 7, start: 3 }, autoResize: true, disabled: false },
    (p) => (
      <div class="cat-wide">
        <Field label="Release notes" disabled={p().disabled}>
          {(control) => (
            <Textarea
              {...control}
              rows={p().rows}
              autoResize={p().autoResize}
              maxRows={7}
              placeholder="What changed?"
            />
          )}
        </Field>
      </div>
    ),
    (p) =>
      example(`<Field label="Release notes"${flag('disabled', p.disabled)}>
  {control => (
    <Textarea {...control} rows={${p.rows}}${flag('autoResize maxRows={7}', p.autoResize)} placeholder="What changed?" />
  )}
</Field>`),
    'Set rows for the initial height. With autoResize, the field grows and shrinks with the text, then scrolls at maxRows. Turn it off to allow manual vertical resizing.',
    'Enter inserts a new line. Tab leaves the field.',
  ),
  Checkbox: demo(
    { state: ['checked', 'unchecked', 'mixed'], disabled: false },
    (p, set) => (
      <label class="cat-row">
        <Checkbox
          checked={p().state === 'checked'}
          indeterminate={p().state === 'mixed'}
          disabled={p().disabled}
          onChange={(e) => set('state', e.currentTarget.checked ? 'checked' : 'unchecked')}
        />
        Include annotations
      </label>
    ),
    (p) =>
      example(
        `<label>
  <Checkbox
    checked={state() === "checked"}
    indeterminate={state() === "mixed"}${flag('disabled', p.disabled)}
    onChange={event => setState(event.currentTarget.checked ? "checked" : "unchecked")}
  />
  Include annotations
</label>`,
        `const [state, setState] = createSignal("${p.state}")`,
      ),
    'Wrap the control and its caption in a label. Set indeterminate when only some items are selected. The next activation clears the mixed state. Only checked controls contribute their value to the form.',
    toggleKeys,
  ),
  Radio: demo(
    { value: ['daily', 'weekly', 'never'], disabled: false },
    (p, set) => {
      const name = createUniqueId()
      return (
        <fieldset class="cat-radio">
          <legend>Email digest</legend>
          <label class="cat-row">
            <Radio
              name={name}
              value="daily"
              disabled={p().disabled}
              checked={p().value === 'daily'}
              onChange={() => set('value', 'daily')}
            />
            Daily
          </label>
          <label class="cat-row">
            <Radio
              name={name}
              value="weekly"
              disabled={p().disabled}
              checked={p().value === 'weekly'}
              onChange={() => set('value', 'weekly')}
            />
            Weekly
          </label>
          <label class="cat-row">
            <Radio
              name={name}
              value="never"
              disabled={p().disabled}
              checked={p().value === 'never'}
              onChange={() => set('value', 'never')}
            />
            Never
          </label>
        </fieldset>
      )
    },
    (p) =>
      example(
        `<fieldset>
  <legend>Email digest</legend>
${['daily', 'weekly', 'never']
  .map(
    (v) => `  <label>
    <Radio name="digest" value="${v}"${flag('disabled', p.disabled)}
      checked={value() === "${v}"}
      onChange={() => setValue("${v}")} />
    ${v[0].toUpperCase() + v.slice(1)}
  </label>`,
  )
  .join('\n')}
</fieldset>`,
        `const [value, setValue] = createSignal("${p.value}")`,
      ),
    'Give every option in a group the same name and its own value. Use a fieldset with a legend so the question is announced alongside each option.',
    'Tab enters the group. Arrow keys move the selection.',
  ),
  SegmentedControl: demo(
    { block: false, disabled: false },
    (p) => {
      const [scale, setScale] = createSignal('week')
      return (
        <div class="cat-wide cat-center">
          <SegmentedControl
            label="Time scale"
            name="scale"
            options={scales}
            value={scale()}
            onValueChange={setScale}
            block={p().block}
            disabled={p().disabled}
          />
        </div>
      )
    },
    (p) =>
      example(
        `<SegmentedControl
  label="Time scale"
  name="scale"
  options={scales}
  value={scale()}
  onValueChange={setScale}${flag('block', p.block)}${flag('disabled', p.disabled)}
/>`,
        `const [scale, setScale] = createSignal("week")
const scales = [
${scales.map((item) => `  { value: "${item.value}", label: "${item.label}" },`).join('\n')}
]`,
      ),
    'Use short labels for a single setting with a small number of choices. Set block to share all available space. Use Tabs when each choice opens its own panel.',
    'Tab focuses the selected option. Arrow keys change the selection.',
  ),
  Switch: demo(
    { checked: true, disabled: false },
    (p, set) => (
      <label class="cat-row">
        <Switch
          checked={p().checked}
          disabled={p().disabled}
          onChange={(e) => set('checked', e.currentTarget.checked)}
        />
        Sync over Wi-Fi
      </label>
    ),
    (p) => switchCode('Sync over Wi-Fi', p.checked, p.disabled),
    'Keep the setting name the same in both states. Bind checked to the current preference and apply changes as soon as onChange fires.',
    toggleKeys,
  ),
  Select: demo(
    { value: ['viewer', 'editor', 'owner'], disabled: false },
    (p, set) => (
      <div class="cat-narrow">
        <Field label="Access level" disabled={p().disabled}>
          {(control) => (
            <Select
              {...control}
              value={p().value}
              onChange={(e) => set('value', e.currentTarget.value as ReturnType<typeof p>['value'])}
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
              <option value="owner">Owner</option>
            </Select>
          )}
        </Field>
      </div>
    ),
    (p) =>
      example(
        `<Field label="Access level"${flag('disabled', p.disabled)}>
  {control => (
    <Select {...control} value={role()}
      onChange={event => setRole(event.currentTarget.value)}>
      <option value="viewer">Viewer</option>
      <option value="editor">Editor</option>
      <option value="owner">Owner</option>
    </Select>
  )}
</Field>`,
        `const [role, setRole] = createSignal("${p.value}")`,
      ),
    'Pass native option elements as children. Use a stable value for each option so display labels can change independently of the stored data.',
    'Use the platform’s picker shortcuts or type the first letters of an option.',
  ),
  Combobox: demo(
    {
      placeholder: ['Find a teammate…', 'Search by role…'],
      empty: ['No results', 'No teammates found'],
      clearable: false,
      disabled: false,
    },
    (p) => {
      const [person, setPerson] = createSignal('')
      return (
        <div class="cat-narrow">
          <Field label="Assignee" disabled={p().disabled}>
            {(control) => (
              <Combobox
                {...control}
                label="Assignee"
                placeholder={p().placeholder}
                empty={p().empty}
                clearable={p().clearable}
                options={people}
                value={person()}
                onValueChange={setPerson}
              />
            )}
          </Field>
        </div>
      )
    },
    (p) =>
      example(
        `<Combobox
  label="Assignee"
  placeholder="${p.placeholder}"${flag('disabled', p.disabled)}
  empty="${p.empty}"${flag('clearable', p.clearable)}
  options={people}
  value={person()}
  onValueChange={setPerson}
/>`,
        peopleCode + "\nconst [person, setPerson] = createSignal('')",
      ),
    'Search by label or hint. Set disabled on an option to keep it visible but unavailable. Try typing “on leave”. Store the value from onValueChange. With clearable, clearing returns an empty string. Set empty to change the message shown and announced when nothing matches.',
    'Up and Down skip disabled options. Enter selects the active match. If all matches are disabled, Enter keeps the search open. Escape cancels the search.',
  ),
  TagInput: demo(
    { maxTags: { start: 5, min: 2, max: 10 }, disabled: false },
    (p) => {
      const [tags, setTags] = createSignal(['Design', 'Research'])
      return (
        <div class="cat-wide">
          <Field label="Keywords" disabled={p().disabled}>
            {(control) => (
              <TagInput
                {...control}
                label="Keywords"
                name="keywords"
                placeholder="Add keyword…"
                value={tags()}
                onValueChange={setTags}
                maxTags={p().maxTags}
              />
            )}
          </Field>
        </div>
      )
    },
    (p) =>
      example(
        `<Field label="Keywords"${flag('disabled', p.disabled)}>
  {control => (
    <TagInput
      {...control}
      label="Keywords"
      name="keywords"
      placeholder="Add keyword…"
      value={tags()}
      onValueChange={setTags}
      maxTags={${p.maxTags}}
    />
  )}
</Field>`,
        'const [tags, setTags] = createSignal(["Design", "Research"])',
      ),
    'Let people enter their own labels or paste a list separated by commas or new lines. Lowering maxTags preserves existing tags. Use MultiSelect when entries must come from a fixed list.',
    'Press Enter or comma to add a tag. Backspace in the empty input focuses the previous tag. Press Backspace again to remove it.',
  ),
  DatePicker: demo(
    {
      placeholder: ['Select date', 'Choose a deadline'],
      period: ['Any date', 'Q1 2024'],
      triggerShowIcon: true,
      clearable: false,
      disabled: false,
    },
    (p) => {
      const limited = createMemo(() => p().period === 'Q1 2024')
      const [date, setDate] = createSignal(() => (limited() ? '2024-01-31' : ''))
      return (
        <div class="cat-narrow">
          <Field label="Due date" disabled={p().disabled}>
            {(control) => (
              <DatePicker
                {...control}
                label="Due date"
                name="due"
                triggerShowIcon={p().triggerShowIcon}
                clearable={p().clearable}
                min={limited() ? '2024-01-01' : undefined}
                max={limited() ? '2024-03-31' : undefined}
                placeholder={p().placeholder}
                value={date()}
                onValueChange={setDate}
              />
            )}
          </Field>
        </div>
      )
    },
    (p) =>
      example(
        `<DatePicker
  label="Due date"
  name="due"${flag('clearable', p.clearable)}${p.triggerShowIcon ? '' : ' triggerShowIcon={false}'}${p.period === 'Q1 2024' ? ' min="2024-01-01" max="2024-03-31"' : ''}
  placeholder="${p.placeholder}"${flag('disabled', p.disabled)}
  value={date()}
  onValueChange={setDate}
/>`,
        `const [date, setDate] = createSignal('${p.period === 'Q1 2024' ? '2024-01-31' : ''}')`,
      ),
    'The trigger shows MM/DD/YY. Use YYYY-MM-DD strings for value, min, max and form submission. Add clearable to reset the date without opening the calendar. Clearing returns an empty string.',
    'Arrow keys move by day or week. Enter chooses a day and Escape closes the calendar.',
  ),
  DateRangePicker: demo(
    { shortcuts: true, clearable: false, disabled: false },
    (p) => {
      const [period, setPeriod] = createSignal<{ start: string; end: string } | undefined>({
        start: '2024-02-26',
        end: '2024-03-03',
      })
      return (
        <div class="cat-wide">
          <Field label="Report period" disabled={p().disabled}>
            {(control) => (
              <DateRangePicker
                {...control}
                label="Report period"
                name="period"
                min="2024-01-01"
                max="2024-03-31"
                clearable={p().clearable}
                maxRangeDays={31}
                shortcuts={p().shortcuts ? shortcuts : undefined}
                value={period()}
                onValueChange={setPeriod}
              />
            )}
          </Field>
        </div>
      )
    },
    (p) =>
      example(
        `<DateRangePicker
  label="Report period"
  name="period"
  min="2024-01-01"
  max="2024-03-31"
  maxRangeDays={31}${flag('clearable', p.clearable)}${flag('shortcuts={shortcuts}', p.shortcuts)}${flag('disabled', p.disabled)}
  value={period()}
  onValueChange={setPeriod}
/>`,
        `const [period, setPeriod] = createSignal<{ start: string; end: string } | undefined>({
  start: "2024-02-26",
  end: "2024-03-03",
})${
          p.shortcuts
            ? `
const shortcuts = [
${shortcuts.map((item) => `  { label: "${item.label}", start: "${item.start}", end: "${item.end}" },`).join('\n')}
]`
            : ''
        }`,
      ),
    'Choose two days or select a shortcut. A matching range displays its shortcut name. Both endpoints count toward maxRangeDays. Add clearable to reset the range from the trigger. Clearing returns undefined. Read both YYYY-MM-DD dates in order with FormData.getAll("period").',
    'Use arrow keys to move. Press Enter to start a range and again to finish. Escape cancels an unfinished selection.',
  ),
  Slider: demo(
    { value: { start: 65, min: 0, max: 100 }, marks: false, disabled: false },
    (p, set) => (
      <div class="cat-narrow">
        <Field label="Volume" detail={p().value + '%'} disabled={p().disabled}>
          {(control) => (
            <Slider
              {...control}
              min={0}
              max={100}
              marks={p().marks ? [0, 25, 50, 75, 100] : undefined}
              value={p().value}
              aria-valuetext={p().value + '%'}
              onInput={(e) => set('value', e.currentTarget.valueAsNumber)}
            />
          )}
        </Field>
      </div>
    ),
    (p) =>
      example(
        `<Field label="Volume" detail={value() + "%"}${flag('disabled', p.disabled)}>
  {control => (
    <Slider {...control} min={0} max={100}${flag('marks={[0, 25, 50, 75, 100]}', p.marks)}
      value={value()} aria-valuetext={value() + "%"}
      onInput={e => setValue(e.currentTarget.valueAsNumber)} />
  )}
</Field>`,
        `const [value, setValue] = createSignal(${p.value})`,
      ),
    'Choose bounds and a step in the displayed unit. Pass marks for native tick marks or link list to a custom datalist. Read valueAsNumber on input for live updates. Use change to commit an expensive operation after a drag.',
    'Arrow keys adjust by one step. Home and End jump to the limits.',
  ),
  Field: demo(
    { required: true, error: false, disabled: false },
    (p) => (
      <div class="cat-narrow">
        <Field
          label="Workspace name"
          required={p().required}
          disabled={p().disabled}
          description="Use 3 to 32 characters."
          error={p().error ? 'This name is taken. Try another.' : undefined}
        >
          {(control) => <Input {...control} placeholder="Studio North" />}
        </Field>
      </div>
    ),
    (p) =>
      example(`<Field
  label="Workspace name"${flag('required', p.required)}${flag('disabled', p.disabled)}
  description="Use 3 to 32 characters."${p.error ? '\n  error="This name is taken. Try another."' : ''}
>
  {control => <Input {...control} placeholder="Studio North" />}
</Field>`),
    'Spread the control object onto the input. It carries id, required, disabled and the ARIA relationships. The error replaces the description and is announced when it changes.',
  ),
  Label: demo(
    { caption: ['Display name', 'Screen name', 'Alias'] },
    (p) => {
      const id = createUniqueId()
      return (
        <div class="cat-narrow cat-stack">
          <Label for={id}>{p().caption}</Label>
          <Input id={id} placeholder="Alex" />
        </div>
      )
    },
    (p) =>
      example(`<>
  <Label for="nickname">${p.caption}</Label>
  <Input id="nickname" placeholder="Alex" />
</>`),
    'Match for to the control’s id. Click the label above to focus the input. When the pair appears more than once, generate a distinct id with createUniqueId().',
  ),
}
