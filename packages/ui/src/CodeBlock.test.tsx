import { render } from '@solidjs/testing-library'
import { createSignal, flush } from 'solid-js'
import { afterEach, expect, test, vi } from 'vitest'
import { CodeBlock } from './CodeBlock'

const snippet = '\nconst html = "<img src=x onerror=alert(1)>"\n\t// 你好\n'

afterEach(() => vi.unstubAllGlobals())

test('CodeBlock keeps source as text during lazy highlighting and when the language changes', async () => {
  const [language, setLanguage] = createSignal('typescript')
  const [source, setSource] = createSignal('old')
  const { getByRole } = render(() => (
    <CodeBlock title="sample.ts" language={language()}>
      {source()}
    </CodeBlock>
  ))
  const pre = getByRole('region', { name: 'sample.ts' })
  expect(pre.textContent).toBe('old')
  setSource(snippet)
  flush()
  expect(pre.textContent).toBe(snippet)
  await vi.waitFor(() =>
    expect(pre.querySelector('[data-token="keyword"]')).toHaveTextContent('const'),
  )
  expect(pre.textContent).toBe(snippet)
  expect(pre.querySelector('img')).toBeNull()
  setLanguage('unknown-language')
  flush()
  expect(pre.querySelector('[data-token="keyword"]')).toBeNull()
  expect(pre.textContent).toBe(snippet)
  setLanguage('')
  flush()
  expect(pre.querySelector('[data-token]')).toBeNull()
  expect(pre.textContent).toBe(snippet)
})

test('copy uses the exact original string, including line breaks and indentation', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  const [source, setSource] = createSignal(snippet)
  const { getByRole } = render(() => <CodeBlock wrap>{source()}</CodeBlock>)
  const button = getByRole('button', { name: 'Copy code' })
  button.click()
  expect(writeText).toHaveBeenCalledWith(snippet)
  await vi.waitFor(() => expect(getByRole('status')).toHaveTextContent('Copied'))
  setSource('updated')
  flush()
  expect(getByRole('status')).toBeEmptyDOMElement()
  expect(getByRole('region').textContent).toBe('updated')
})

test('clipboard rejection selects only the code, and copy can be disabled', async () => {
  vi.stubGlobal('navigator', {
    clipboard: { writeText: vi.fn().mockRejectedValue(new Error('Denied')) },
  })
  const [copyable, setCopyable] = createSignal(true)
  const { getByRole, queryByRole } = render(() => (
    <CodeBlock title="Preview" copyable={copyable()}>
      {snippet}
    </CodeBlock>
  ))
  getByRole('button', { name: 'Copy code' }).click()
  await vi.waitFor(() => expect(getByRole('status')).toHaveTextContent('Selected'))
  expect(document.getSelection()?.toString()).toBe(snippet)
  setCopyable(false)
  flush()
  expect(queryByRole('button')).toBeNull()
  expect(getByRole('region').textContent).toBe(snippet)
})

test('a pending clipboard response cannot report success for a new snippet', async () => {
  const pending = Promise.withResolvers<void>()
  vi.stubGlobal('navigator', { clipboard: { writeText: () => pending.promise } })
  const [source, setSource] = createSignal(snippet)
  const { getByRole } = render(() => <CodeBlock>{source()}</CodeBlock>)
  getByRole('button').click()
  setSource('new')
  flush()
  pending.resolve()
  await pending.promise
  flush()
  expect(getByRole('status')).toBeEmptyDOMElement()
})

test('loading a grammar does not erase the manual copy selection', async () => {
  vi.stubGlobal('navigator', {})
  const { getByRole } = render(() => <CodeBlock language="typescript">{snippet}</CodeBlock>)
  getByRole('button').click()
  await vi.dynamicImportSettled()
  flush()
  expect(document.getSelection()?.toString()).toBe(snippet)
  document.getSelection()?.removeAllRanges()
  document.dispatchEvent(new Event('selectionchange'))
  flush()
  expect(getByRole('region').querySelector('[data-token="keyword"]')).toHaveTextContent('const')
})
