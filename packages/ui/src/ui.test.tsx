import { fireEvent, render } from '@solidjs/testing-library'
import * as stylex from '@stylexjs/stylex'
import { createSignal, flush } from 'solid-js'
import { expect, test, vi } from 'vitest'
import {
  Accordion,
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  Radio,
  Select,
  Switch,
  Tabs,
  Text,
  Textarea,
} from './index'

const overrides = stylex.create({ square: { borderRadius: 0 } })

test('Button submits only when requested and respects disabled', () => {
  const submit = vi.fn()
  const { getByText } = render(() => (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <Button>Cancel</Button>
      <Button type="submit" disabled>
        Blocked
      </Button>
      <Button type="submit">Save</Button>
    </form>
  ))
  getByText('Cancel').click()
  getByText('Blocked').click()
  expect(submit).not.toHaveBeenCalled()
  getByText('Save').click()
  expect(submit).toHaveBeenCalledOnce()
})

test('Loading keeps focus, name and original children while blocking repeat submits', () => {
  const [busy, setBusy] = createSignal(false)
  const click = vi.fn()
  const submit = vi.fn()
  const { getByRole } = render(() => (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <Button type="submit" loading={busy()} onClick={click}>
        Save draft
      </Button>
    </form>
  ))
  const button = getByRole('button', { name: 'Save draft' })
  const label = button.firstElementChild
  button.focus()
  setBusy(true)
  flush()
  expect(button).toHaveFocus()
  expect(button).toHaveAttribute('aria-busy', 'true')
  expect(button).toHaveAttribute('aria-disabled', 'true')
  expect(button).not.toHaveAttribute('loading')
  expect(getByRole('button', { name: 'Save draft' })).toBe(button)
  expect(button.firstElementChild).toBe(label)
  button.click()
  expect(click).not.toHaveBeenCalled()
  expect(submit).not.toHaveBeenCalled()
  setBusy(false)
  flush()
  expect(button).not.toHaveAttribute('aria-busy')
  expect(button).not.toHaveAttribute('aria-disabled')
  expect(button.firstElementChild).toBe(label)
  button.click()
  expect(click).toHaveBeenCalledOnce()
  expect(submit).toHaveBeenCalledOnce()
})

test('Input forwards its ref, label, native props and reactive value', () => {
  const [name, setName] = createSignal('')
  let field: HTMLInputElement | undefined
  const { getByLabelText } = render(() => (
    <>
      <label for="user">Name</label>
      <Input
        id="user"
        ref={(el) => {
          field = el
        }}
        required
        value={name()}
        aria-invalid={name() ? 'false' : 'true'}
        onInput={(event) => setName(event.currentTarget.value)}
      />
    </>
  ))
  const input = getByLabelText('Name')
  expect(input).toBe(field)
  expect(input).toBeRequired()
  expect(input).toHaveAttribute('aria-invalid', 'true')
  fireEvent.input(input, { target: { value: 'Ada' } })
  flush()
  expect(input).toHaveValue('Ada')
  expect(input).toHaveAttribute('aria-invalid', 'false')
  setName('Grace')
  flush()
  expect(input).toHaveValue('Grace')
})

test('Variants, children and xstyle update in place without passing UI props to the DOM', () => {
  const [active, setActive] = createSignal(false)
  const { getByRole, container } = render(() => (
    <Card pad tone="raised" xstyle={active() && overrides.square} role="group">
      <Text strong size="lg">
        Build
      </Text>
      <Badge role="status" tone={active() ? 'success' : 'neutral'}>
        {active() ? 'Ready' : 'Idle'}
      </Badge>
      <Button size="sm" onClick={() => setActive(true)}>
        Run
      </Button>
    </Card>
  ))
  const card = getByRole('group')
  const status = getByRole('status')
  const initial = status.className
  expect(container.querySelector('[tone],[pad],[strong],[size],[xstyle]')).toBeNull()
  getByRole('button').click()
  flush()
  expect(status).toHaveTextContent('Ready')
  expect(status.className).not.toBe(initial)
  expect(card).toHaveClass(stylex.attrs(overrides.square).class!)
})

test('Native controls submit their names and values and skip disabled fields', () => {
  const { getByRole, container } = render(() => (
    <form>
      <Checkbox name="notify" value="yes" aria-label="Notify" />
      <Checkbox name="skip" checked disabled />
      <Switch name="sync" aria-label="Sync" />
      <Radio name="plan" aria-label="Basic" value="basic" />
      <Radio name="plan" aria-label="Plus" value="plus" />
      <Select name="team" aria-label="Team">
        <option>A</option>
        <option>B</option>
      </Select>
      <Textarea name="message" aria-label="Message" />
    </form>
  ))
  getByRole('checkbox', { name: 'Notify' }).click()
  getByRole('switch').click()
  getByRole('radio', { name: 'Basic' }).click()
  getByRole('radio', { name: 'Plus' }).click()
  fireEvent.change(getByRole('combobox'), { target: { value: 'B' } })
  fireEvent.input(getByRole('textbox'), { target: { value: 'Hello' } })
  flush()
  expect(getByRole('radio', { name: 'Basic' })).not.toBeChecked()
  const data = new FormData(container.querySelector('form')!)
  expect(Object.fromEntries(data)).toEqual({
    notify: 'yes',
    sync: 'on',
    plan: 'plus',
    team: 'B',
    message: 'Hello',
  })
})

test('Tabs cycle with the keyboard and retain input state', () => {
  const changed = vi.fn()
  const items = [
    { value: 'edit', label: 'Edit', panel: () => <Input aria-label="Draft" /> },
    { value: 'help', label: 'Help', panel: () => <Accordion summary="Details">Guide</Accordion> },
  ]
  const { getByRole, getByText } = render(() => (
    <Tabs label="Sections" items={items} onValueChange={changed} />
  ))
  const edit = getByRole('tab', { name: 'Edit' })
  const help = getByRole('tab', { name: 'Help' })
  fireEvent.input(getByRole('textbox'), { target: { value: 'Draft' } })
  fireEvent.keyDown(edit, { key: 'ArrowLeft' })
  flush()
  expect(help).toHaveFocus()
  expect(help).toHaveAttribute('aria-selected', 'true')
  expect(getByRole('tabpanel')).toHaveAttribute('id', help.getAttribute('aria-controls'))
  getByText('Details').click()
  expect(getByText('Details').closest('details')).toHaveAttribute('open')
  fireEvent.keyDown(help, { key: 'Home' })
  flush()
  expect(edit).toHaveFocus()
  expect(getByRole('textbox')).toHaveValue('Draft')
  expect(changed.mock.calls).toEqual([['help'], ['edit']])
})

test('Controlled tabs keep the active panel until the owner accepts a change', () => {
  const [value, setValue] = createSignal('two')
  const changed = vi.fn()
  const items = [
    { value: 'one', label: 'One', panel: () => 'First' },
    { value: 'two', label: 'Two', panel: () => 'Second' },
  ]
  const { getByRole } = render(() => (
    <Tabs label="Steps" items={items} value={value()} onValueChange={changed} />
  ))
  getByRole('tab', { name: 'One' }).click()
  flush()
  expect(changed).toHaveBeenCalledWith('one')
  expect(getByRole('tabpanel')).toHaveTextContent('Second')
  setValue('one')
  flush()
  expect(getByRole('tabpanel')).toHaveTextContent('First')
})

test('Tabs share inline items between the active tab and its panel', () => {
  const { getByRole } = render(() => (
    <Tabs
      label="Views"
      items={['List', 'Grid'].map((value) => ({ value, label: value, panel: () => value }))}
    />
  ))
  const list = getByRole('tab', { name: 'List' })
  expect(list).toHaveAttribute('aria-selected', 'true')
  expect(getByRole('tabpanel')).toHaveTextContent('List')
  fireEvent.keyDown(list, { key: 'ArrowRight' })
  flush()
  expect(getByRole('tab', { name: 'Grid' })).toHaveFocus()
  expect(getByRole('tabpanel')).toHaveTextContent('Grid')
})
