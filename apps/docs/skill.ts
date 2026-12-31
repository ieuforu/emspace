// Server-only. Read the same definitions as the live catalog without mounting any controls.
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { zipSync, strToU8 } from 'fflate'
import { version } from '../../packages/ui/package.json'
import { demos } from './src/catalog/demos'
import { catalog, type ComponentName } from './src/catalog/directory'
import { properties } from './src/catalog/props'

function reference(name: ComponentName) {
  const { usage, keyboard, defaultCode } = demos[name]
  const rows = properties[name].map(
    ([key, type, initial]) => '- `' + key + '` · `' + type + '`' + (initial ? ' · ' + initial : ''),
  )
  return [
    '# ' + name + ' · emspace@' + version,
    usage,
    ...(keyboard ? ['## Keyboard', keyboard] : []),
    '## Key props',
    rows.join('\n'),
    '## Example',
    '```tsx\n' + defaultCode() + '\n```',
    '',
  ].join('\n\n')
}

export async function createSkill() {
  const root = join(import.meta.dirname, '../..')
  const skill = join(root, 'skills/emspace')
  const files: Record<string, Uint8Array> = {}
  const refs = await readdir(join(skill, 'references'))
  for (const name of [
    'SKILL.md',
    'agents/openai.yaml',
    ...refs
      .filter((name) => name.endsWith('.md'))
      .sort()
      .map((name) => 'references/' + name),
  ]) {
    files['emspace/' + name] = await readFile(join(skill, name))
  }
  files['emspace/LICENSE'] = await readFile(join(root, 'LICENSE'))
  const index = [
    '# Emspace · ' + version,
    '',
    'In a Solid 2 project, install the version used by these examples.',
    '',
    '```sh',
    'npm install emspace@' + version,
    '```',
    '',
    'For an existing project, run `npm ls emspace` to check the installed version first.',
  ]
  let group
  for (const item of catalog) {
    if (group !== item.group) {
      group = item.group
      index.push('', '## ' + group, '')
    }
    const path = 'components/' + item.name + '.md'
    index.push(`- [${item.name}](${path}) · ${item.description}`)
    files['emspace/references/' + path] = strToU8(reference(item.name))
  }
  files['emspace/references/catalog.md'] = strToU8(index.join('\n') + '\n')
  return zipSync(files, { mtime: new Date(2000, 0, 1) })
}
