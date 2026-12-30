import { createMemo, createSignal, createUniqueId, Show } from 'solid-js'
import {
  Checkbox,
  Combobox,
  DatePicker,
  Field,
  Input,
  Label,
  Radio,
  Select,
  Slider,
  Switch,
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
const people = [
  { value: 'mei', label: 'Mei Chen', hint: 'Design' },
  { value: 'sam', label: 'Sam Rivers', hint: 'Product' },
  { value: 'iman', label: 'Iman Saleh', hint: 'Engineering' },
  { value: 'riku', label: 'Riku Tanaka', hint: 'Design' },
]
const peopleCode = `const people = [
${people.map((o) => `  { value: "${o.value}", label: "${o.label}", hint: "${o.hint}" },`).join('\n')}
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
              {(type) => <Input {...control} type={type} placeholder={inputsByType[type][1]} />}
            </Show>
          )}
        </Field>
      </div>
    ),
    (p) =>
      example(`<Field label="${inputsByType[p.type][0]}"${flag('disabled', p.disabled)}${flag('error="Check the format and try again."', p.invalid)}>
  {control => (
    <Input
      {...control}
      type="${p.type}"
      placeholder="${inputsByType[p.type][1]}"
    />
  )}
</Field>`),
    'Use type to request the appropriate keyboard and native validation. Keep the label visible after typing. A Field connects the error message to the input and sets aria-invalid.',
  ),
  Textarea: demo(
    { rows: { min: 2, max: 7, start: 3 }, disabled: false },
    (p) => (
      <div class="cat-wide">
        <Field label="Release notes" disabled={p().disabled}>
          {(control) => <Textarea {...control} rows={p().rows} placeholder="What changed?" />}
        </Field>
      </div>
    ),
    (p) =>
      example(`<Field label="Release notes"${flag('disabled', p.disabled)}>
  {control => (
    <Textarea {...control} rows={${p.rows}} placeholder="What changed?" />
  )}
</Field>`),
    'Rows sets the initial height. People can still resize the field vertically. Pass maxlength to enforce a length limit and explain that limit alongside the label.',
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
  empty="${p.empty}"
  options={people}
  value={person()}
  onValueChange={setPerson}
/>`,
        peopleCode + "\nconst [person, setPerson] = createSignal('')",
      ),
    'Each option has a value, a visible label and an optional searchable hint. Try typing “design”. Store the selected value from onValueChange, which fires only when a choice is committed. Set empty to change the message shown and announced when nothing matches.',
    'Up and Down move through matches. Enter selects a result. Escape cancels the search.',
  ),
  DatePicker: demo(
    {
      placeholder: ['Select date', 'Choose a deadline'],
      period: ['Any date', 'Q1 2024'],
      triggerShowIcon: true,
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
  name="due"${p.triggerShowIcon ? '' : ' triggerShowIcon={false}'}${p.period === 'Q1 2024' ? ' min="2024-01-01" max="2024-03-31"' : ''}
  placeholder="${p.placeholder}"${flag('disabled', p.disabled)}
  value={date()}
  onValueChange={setDate}
/>`,
        `const [date, setDate] = createSignal('${p.period === 'Q1 2024' ? '2024-01-31' : ''}')`,
      ),
    'Use YYYY-MM-DD strings for value, min and max. Hide the calendar icon with triggerShowIcon={false} when the label already makes the purpose clear. Clearing the date returns an empty string. Add name to include the date in a form submission.',
    'Arrow keys move by day or week. Enter chooses a day and Escape closes the calendar.',
  ),
  Slider: demo(
    { value: { start: 65, min: 0, max: 100 }, disabled: false },
    (p, set) => (
      <div class="cat-narrow">
        <Field label="Volume" detail={p().value + '%'} disabled={p().disabled}>
          {(control) => (
            <Slider
              {...control}
              min={0}
              max={100}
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
    <Slider {...control} min={0} max={100}
      value={value()} aria-valuetext={value() + "%"}
      onInput={e => setValue(e.currentTarget.valueAsNumber)} />
  )}
</Field>`,
        `const [value, setValue] = createSignal(${p.value})`,
      ),
    'Choose bounds and a step in the displayed unit. Link list to a datalist of common values for native tick marks. Read valueAsNumber on input for live updates. Use change to commit an expensive operation after a drag.',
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
