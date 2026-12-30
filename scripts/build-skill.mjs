import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'

const root = resolve(import.meta.dirname, '..')
const docs = resolve(root, 'apps/docs')
const server = await createServer({
  root: docs,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
})
try {
  const { createSkill } = await server.ssrLoadModule('/skill.ts')
  const zip = await createSkill()
  const output = resolve(root, 'dist')
  await mkdir(output, { recursive: true })
  await writeFile(resolve(output, 'emspace-skill.zip'), zip)
  if (process.argv.includes('--site')) {
    await writeFile(resolve(docs, 'dist/client/emspace-skill.zip'), zip)
  }
  console.log('Built emspace-skill.zip')
} finally {
  await server.close()
}
