import { fireEvent, render } from '@solidjs/testing-library'
import { createSignal, flush, For } from 'solid-js'
import CommandContent from './CommandContent'

import { expect, test, vi } from 'vitest'
import {
  colorRoles,
  cssTokens,
  spaceScale,
  createSelection,
  createSpring,
  nextListIndex,
  Text,
  typeScale,
  type TypeRole,
} from './index'

test('CSS tokens agree with the public color roles and spacing scale', () => {
  for (const [role, variable] of Object.entries(colorRoles)) {
    expect(cssTokens.color[role as keyof typeof colorRoles]).toBe('var(' + variable + ')')
  }
  const gaps = Object.values(cssTokens.space).filter((value) => value.endsWith('rem'))
  expect(gaps.map((value) => parseFloat(value) * 16)).toEqual(spaceScale)
})

test('List navigation handles empty lists, disabled items, boundaries and RTL', () => {
  expect(nextListIndex('ArrowDown', -1, 0)).toBeUndefined()
  expect(nextListIndex('ArrowDown', -1, 3, { disabled: () => true })).toBeUndefined()
  expect(nextListIndex('ArrowDown', 2, 3, { loop: false })).toBeUndefined()
  expect(nextListIndex('ArrowDown', 2, 3, { disabled: (i) => i === 0 })).toBe(1)
  expect(nextListIndex('End', 0, 3, { disabled: (i) => i === 2 })).toBe(1)
  expect(nextListIndex('ArrowUp', -1, 3)).toBe(2)
  expect(nextListIndex('ArrowRight', 0, 3, { orientation: 'horizontal', rtl: true })).toBe(2)
  expect(nextListIndex('ArrowRight', 0, 3)).toBeUndefined()
})

test('An uncontrolled cursor tracks an item across reordering and recovers from filtering', () => {
  const [items, setItems] = createSignal(['Ada', 'Sam', 'Jo'])
  const change = vi.fn()
  let advance!: () => void
  const { getByRole } = render(() => {
    const selection = createSelection({
      items,
      key: (s) => s,
      onChange: change,
      disabled: (item) => item === 'Sam',
    })
    advance = () => selection.move('ArrowDown')
    return <output>{selection.current() ?? 'empty'}</output>
  })
  expect(getByRole('status')).toHaveTextContent('Ada')
  advance()
  flush()
  expect(change).toHaveBeenCalledWith('Jo')
  setItems(['Sam', 'Jo', 'Ada'])
  flush()
  expect(getByRole('status')).toHaveTextContent('Jo')
  setItems(['Sam'])
  flush()
  expect(getByRole('status')).toHaveTextContent('empty')
  advance()
  expect(change).toHaveBeenCalledTimes(1)
})

test('A spring keeps its position across reversals and stops immediately on reduced motion', () => {
  let frameId = 0
  const frames = new Map<number, FrameRequestCallback>()
  const media = new EventTarget()
  vi.stubGlobal('matchMedia', () => media)
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
    frames.set(++frameId, fn)
    return frameId
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
  function tick(time: number) {
    const current = [...frames.values()]
    frames.clear()
    current.forEach((fn) => fn(time))
    flush()
  }
  try {
    const [goal, setGoal] = createSignal(0)
    const { getByRole, unmount } = render(() => {
      const value = createSpring(goal)
      return <output>{value()}</output>
    })
    const value = () => Number(getByRole('status').textContent)
    setGoal(100)
    flush()
    tick(performance.now() + 16)
    const moving = value()
    expect(moving).toBeGreaterThan(0)
    expect(moving).toBeLessThan(100)
    setGoal(0)
    flush()
    expect(value()).toBe(moving)
    expect(frames.size).toBe(1)
    media.dispatchEvent(Object.assign(new Event('change'), { matches: true }))
    flush()
    expect(value()).toBe(0)
    expect(frames.size).toBe(0)
    setGoal(10)
    flush()
    const start = performance.now()
    for (let i = 1; i <= 100; i++) tick(start + i * 16)
    expect(value()).toBe(10)
    expect(frames.size).toBe(0)
    setGoal(20)
    flush()
    unmount()
    expect(frames.size).toBe(0)
  } finally {
    vi.unstubAllGlobals()
  }
})

test('Text exposes all reference sizes without leaking the variant attribute', () => {
  const roles = Object.keys(typeScale) as TypeRole[]
  const { container } = render(() => (
    <For each={roles}>{(role) => <Text variant={role}>{role}</Text>}</For>
  ))
  expect(container.querySelector('[variant]')).toBeNull()
  expect(
    new Set(Array.from(container.querySelectorAll('span'), (node) => node.className)).size,
  ).toBe(roles.length)
})

test('An empty command list has no selectable item and restores an active option after editing', async () => {
  const change = vi.fn()
  const { getByRole } = render(() => (
    <CommandContent
      title="Command"
      onSelect={change}
      options={[{ value: 'save', label: 'Save' }]}
    />
  ))
  const input = getByRole('combobox')
  await vi.waitFor(() => expect(input).toHaveAttribute('aria-activedescendant'))
  fireEvent.input(input, { target: { value: 'unmatched' } })
  flush()
  await vi.waitFor(() => expect(getByRole('status')).toHaveTextContent('No results'))
  expect(input).not.toHaveAttribute('aria-activedescendant')
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(change).not.toHaveBeenCalled()
  fireEvent.input(input, { target: { value: 'Sav' } })
  flush()
  await vi.waitFor(() =>
    expect(input).toHaveAttribute(
      'aria-activedescendant',
      getByRole('option', { name: 'Save' }).id,
    ),
  )
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(change).toHaveBeenCalledWith('save')
})

test('Command matches hints and waits for Chinese composition to complete before running', async () => {
  const select = vi.fn()
  const { getByRole } = render(() => (
    <CommandContent
      title="操作"
      onSelect={select}
      options={[
        { value: 'read', label: '阅读', hint: '浏览' },
        { value: 'create', label: '添加笔记', hint: '新建' },
      ]}
    />
  ))
  const input = getByRole('combobox', { name: '操作' })
  const target = getByRole('option', { name: '添加笔记 新建' })
  await vi.waitFor(() => expect(input).toHaveAttribute('aria-activedescendant'))
  for (const text of ['新建', '笔记', '笔记 新建']) {
    fireEvent.input(input, { target: { value: text } })
    flush()
    await vi.waitFor(() => expect(input).toHaveAttribute('aria-activedescendant', target.id))
  }
  fireEvent.compositionStart(input)
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true, keyCode: 229 })
  fireEvent.compositionEnd(input, { data: '笔记' })
  flush()
  expect(select).not.toHaveBeenCalled()
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(select).toHaveBeenCalledExactlyOnceWith('create')
})
