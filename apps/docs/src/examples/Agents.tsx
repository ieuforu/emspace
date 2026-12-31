import { For } from 'solid-js'
import { Icon, IconButton, Tabs } from 'emspace'
import { version } from '../../../../packages/ui/package.json'
import { catalog } from '../catalog/directory'
import { paths } from '../router'
import { createClipboard } from '../studio/theme'
import { InvitationStudy } from './InvitationStudy'
import './agents.css'

const installCommand = 'npm install emspace@' + version
const clients = [
  {
    label: 'Codex',
    directory: '.agents/skills/',
    command: '$emspace',
    docs: 'https://learn.chatgpt.com/docs/build-skills',
  },
  {
    label: 'Claude Code',
    directory: '.claude/skills/',
    command: '/emspace',
    docs: 'https://code.claude.com/docs/en/skills',
  },
]
const references = [
  ['Foundations', 'Theme inheritance, type and spacing', paths.tokens()],
  ['Composition', 'Control selection and form layout', paths.patterns()],
  ['Interaction', 'Loading, feedback and focus recovery', paths.craft() + '#cr-loading'],
  ['Accessibility', 'Keyboard paths, zoom and error recovery', paths.craft() + '#cr-focus'],
  ['Component catalog', catalog.length + ' references with key props and TSX examples', paths.ui()],
]

function Install() {
  const { copy, Feedback } = createClipboard()
  const items = clients.map((client) => ({
    label: client.label,
    value: client.directory,
    panel: () => {
      const prompt =
        client.command +
        ' Build a project invitation form with email validation, a role picker and up to two searchable teams.'
      return (
        <div class="ag-setup">
          <div class="ag-copy">
            <div>
              <span>Extract the ZIP into</span>
              <code>{client.directory}</code>
            </div>
            <IconButton
              icon="copy"
              label="Copy directory"
              size="sm"
              onClick={() => copy(client.directory)}
            />
          </div>
          <div class="ag-copy">
            <div>
              <span>Try a prompt</span>
              <code>{prompt}</code>
            </div>
            <IconButton icon="copy" label="Copy prompt" size="sm" onClick={() => copy(prompt)} />
          </div>
          <a href={client.docs} target="_blank" rel="noopener noreferrer" class="ds-anchor">
            {client.label} skill docs <span aria-hidden="true">↗</span>
          </a>
        </div>
      )
    },
  }))
  return (
    <section class="ag-install" aria-labelledby="ag-install">
      <div class="ag-intro">
        <h2 id="ag-install">Install the skill</h2>
        <div class="ag-setup">
          <div class="ag-copy">
            <div>
              <span>Install in your Solid 2 project</span>
              <code>{installCommand}</code>
            </div>
            <IconButton
              icon="copy"
              label="Copy install command"
              size="sm"
              onClick={() => copy(installCommand)}
            />
          </div>
        </div>
        <p>
          Unzip the matching skill at the path shown, relative to your project root. Keep the
          enclosed <code>emspace</code> folder intact.
        </p>
        <a
          class="ds-button ag-download"
          download="emspace-skill.zip"
          href={import.meta.env.BASE_URL + 'emspace-skill.zip?v=' + version}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 20 20"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
            fill="none"
            aria-hidden="true"
          >
            <path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" />
          </svg>
          Download skill
        </a>
      </div>
      <div class="ag-clients">
        <Tabs label="Coding agent" items={items} />
      </div>
      <Feedback />
    </section>
  )
}

export function Agents() {
  return (
    <div class="ag-page">
      <Install />
      <InvitationStudy />
      <section class="ag-install" aria-labelledby="ag-refs">
        <div class="ag-intro">
          <h2 id="ag-refs">Inside the skill</h2>
          <p>
            The agent starts with <code>SKILL.md</code> and reads individual references as needed.
            Explore the same decisions in the studio.
          </p>
        </div>
        <div class="ag-refs">
          <For each={references}>
            {([name, detail, path]) => (
              <a href={path}>
                <div>
                  <strong>{name}</strong>
                  <span>{detail}</span>
                </div>
                <Icon name="arrowRight" size={16} />
              </a>
            )}
          </For>
        </div>
      </section>
    </div>
  )
}
