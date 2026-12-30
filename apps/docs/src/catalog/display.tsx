import { For } from 'solid-js'
import {
  Avatar,
  Badge,
  Card,
  CodeBlock,
  Icon,
  Separator,
  Table,
  Text,
  iconNames,
  typeScale,
  type TypeRole,
} from 'emspace'
import { demo, example, flag } from './spec'

const badgeText = {
  success: 'Published',
  warning: 'In review',
  danger: 'Rejected',
  info: 'Scheduled',
  accent: 'Featured',
  neutral: 'Draft',
}
const badgeIcons = {
  success: 'check',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
  accent: 'star',
  neutral: 'edit',
} as const
const samples = {
  typescript: [
    'duration.ts',
    'export function duration(minutes: number) {\n  const hours = Math.floor(minutes / 60)\n  return `${hours}h ${minutes % 60}m`\n}',
  ],
  python: [
    'duration.py',
    'def duration(minutes):\n    hours, rest = divmod(minutes, 60)\n    return f"{hours}h {rest}m"',
  ],
  json: ['trip.json', '{\n  "route": "North Pier to Donggang",\n  "minutes": 75\n}'],
  bash: ['terminal', 'pnpm create lve coastal-guide --no-install'],
  text: [
    'notes.txt',
    'North Pier → Donggang · 06:18 – 07:33\nKeep your ticket until you leave the station.',
  ],
}
const files = [
  { name: 'Cover.png', size: 428 },
  { name: 'Logo.svg', size: 16 },
  { name: 'Brief.pdf', size: 92 },
]
type FileRow = (typeof files)[number]
const variants: (TypeRole | 'code' | 'label')[] = [
  'body',
  ...(Object.keys(typeScale) as TypeRole[]).filter((k) => k !== 'body'),
  'code',
  'label',
]

export const displays = {
  Avatar: demo(
    {
      name: ['Mei Chen', 'Riku Tanaka', 'Sam', '王 明'],
      size: { min: 24, max: 72, start: 40 },
      content: ['initials', 'image', 'icon', 'count'],
    },
    (p) => (
      <div class="cat-row">
        <Avatar
          name={p().content === 'count' ? '1,200 more members' : p().name}
          size={p().size}
          src={p().content === 'image' ? import.meta.env.BASE_URL + 'brand/favicon.svg' : undefined}
          icon={p().content === 'icon' ? <Icon name="star" /> : undefined}
          overflowCount={p().content === 'count' ? 1200 : undefined}
          decorative
        />
        <Text strong>{p().content === 'count' ? '1,200 more members' : p().name}</Text>
      </div>
    ),
    (p) => {
      const label = p.content === 'count' ? '1,200 more members' : p.name
      const extra = {
        initials: '',
        image: ' src="/brand/favicon.svg"',
        icon: ' icon={<Icon name="star" />}',
        count: ' overflowCount={1200}',
      }
      return example(`<div style={{ display: "flex", "align-items": "center", gap: "10px" }}>
  <Avatar name="${label}" size={${p.size}}${extra[p.content]} decorative />
  <Text strong>${label}</Text>
</div>`)
    },
    'Use the full name for a standalone avatar. Set decorative beside a visible name. While a photo loads or if it fails, the avatar shows an icon, a compact count or initials. Give counts a full label such as “1,200 more members”. The default diameter is 28px, or 24px with small. An explicit size in pixels takes precedence.',
  ),
  Badge: demo(
    {
      tone: ['success', 'neutral', 'accent', 'info', 'warning', 'danger'],
      variant: ['soft', 'outline', 'solid'],
      size: ['sm', 'md', 'lg'],
      marker: ['none', 'dot', 'icon'],
      align: ['box', 'text'],
      pill: false,
    },
    (p) => (
      <div
        class="cat-stack"
        style={{
          'justify-items': 'start',
          padding: '0.75rem',
          width: '11rem',
          'box-sizing': 'border-box',
        }}
      >
        <Text strong>Coastal light</Text>
        <Badge
          tone={p().tone}
          variant={p().variant}
          size={p().size}
          align={p().align}
          pill={p().pill}
          dot={p().marker === 'dot'}
        >
          {p().marker === 'icon' && <Icon name={badgeIcons[p().tone]} />}
          {badgeText[p().tone]}
        </Badge>
      </div>
    ),
    (p) =>
      example(`<div style={{ display: "grid", "justify-items": "start", gap: "8px", padding: "0.75rem",
  width: "min(100%, 11rem)", "box-sizing": "border-box" }}>
  <Text strong>Coastal light</Text>
  <Badge tone="${p.tone}" variant="${p.variant}" size="${p.size}" align="${p.align}"${flag('pill', p.pill)}${flag('dot', p.marker === 'dot')}>
    ${p.marker === 'icon' ? `<Icon name="${badgeIcons[p.tone]}" /> ` : ''}${badgeText[p.tone]}
  </Badge>
</div>`),
    'Use a short status that makes sense without color. A dot or icon can reinforce the label. Omit the icon size to follow the badge. At the start of a column, align="text" lets the background extend into the gutter. Keep box alignment for badges in a row.',
  ),
  Card: demo(
    { tone: ['raised', 'inset'], pad: true },
    (p) => (
      <div class="cat-narrow">
        <Card tone={p().tone} pad={p().pad}>
          <div class="cat-row">
            <Icon name="folder" size={22} />
            <div class="cat-pair">
              <Text strong>Brand assets</Text>
              <Text size="sm" tone="muted">
                12 files · Updated today
              </Text>
            </div>
          </div>
        </Card>
      </div>
    ),
    (p) =>
      example(`<Card tone="${p.tone}"${flag('pad', p.pad)}>
  <div style={{ display: "flex", gap: "12px", "align-items": "center" }}>
    <Icon name="folder" size={22} />
    <div style={{ display: "grid" }}>
      <Text strong>Brand assets</Text>
      <Text size="sm" tone="muted">12 files · Updated today</Text>
    </div>
  </div>
</Card>`),
    'Use pad for a self-contained block. Omit it for edge-to-edge images and tables. A Card renders a div, so add an actual link or button for any action.',
  ),
  CodeBlock: demo(
    {
      language: ['typescript', 'python', 'json', 'bash', 'text'],
      title: true,
      wrap: false,
      copyable: true,
    },
    (p) => (
      <div class="cat-wide">
        <CodeBlock
          language={p().language}
          title={p().title ? samples[p().language][0] : undefined}
          wrap={p().wrap}
          copyable={p().copyable}
        >
          {samples[p().language][1]}
        </CodeBlock>
      </div>
    ),
    (p) =>
      example(
        `<CodeBlock language="${p.language}"${p.title ? ` title="${samples[p.language][0]}"` : ''}${flag('wrap', p.wrap)}${p.copyable ? '' : ' copyable={false}'}>
  {source}
</CodeBlock>`,
        `const source = ${JSON.stringify(samples[p.language][1])}`,
      ),
    'Pass the original source string. Use title for a filename and wrap for long lines. Unrecognized languages stay plain. Copy preserves whitespace even when lines wrap. If the clipboard is unavailable, the original text is selected for manual copying.',
    'Use Tab to reach the copy button. When the code overflows, focus the code region and scroll with the arrow keys.',
  ),
  Icon: demo(
    {
      name: ['star', ...iconNames.filter((name) => name !== 'star')],
      size: { min: 12, max: 48, start: 28 },
      weight: ['medium', 'regular', 'bold'],
      filled: false,
    },
    (p, set) => (
      <div class="cat-icons">
        <div class="cat-selected-icon">
          <Icon
            name={p().name}
            size={p().size}
            weight={p().weight}
            filled={p().filled}
            label={p().name}
          />
        </div>
        <div class="cat-palette" role="group" aria-label="Icon names">
          <For each={iconNames}>
            {(name) => (
              <button
                type="button"
                title={name}
                aria-label={name}
                aria-pressed={p().name === name ? 'true' : 'false'}
                onClick={() => set('name', name)}
              >
                <Icon name={name} size={17} weight={p().weight} />
              </button>
            )}
          </For>
        </div>
      </div>
    ),
    (p) =>
      example(
        `<Icon name="${p.name}" size={${p.size}} weight="${p.weight}"${flag('filled', p.filled)} label="${p.name}" />`,
      ),
    'Choose a name from iconNames. Match the stroke weight to the nearby text. Closed paths such as star or play can be filled. Omit label for a decorative icon. Give a standalone icon a label that describes its meaning.',
  ),
  Separator: demo(
    { vertical: true, decorative: false },
    (p) => (
      <div class={p().vertical ? 'cat-row' : 'cat-narrow cat-stack'}>
        <Text>Draft</Text>
        <Separator vertical={p().vertical} decorative={p().decorative} />
        <Text tone="muted">Review</Text>
      </div>
    ),
    (p) =>
      example(`<div style={{ display: "flex", gap: "12px", "flex-direction": "${p.vertical ? 'row' : 'column'}" }}>
  <Text>Draft</Text>
  <Separator${flag('vertical', p.vertical)}${flag('decorative', p.decorative)} />
  <Text tone="muted">Review</Text>
</div>`),
    'A vertical rule stretches to the height of its flex row. Set decorative if the surrounding markup already communicates the grouping.',
  ),
  Table: demo(
    { figures: ['tabular', 'proportional'], empty: false },
    (p) => (
      <div class="cat-wide">
        <Table<FileRow>
          rows={p().empty ? [] : files}
          figures={p().figures}
          label="Downloads"
          empty="No files yet."
          columns={[
            {
              label: 'Name',
              cell: (row) => row.name,
              compare: (a, b) => a.name.localeCompare(b.name),
            },
            {
              label: 'Size',
              numeric: true,
              cell: (row) => row.size + ' KB',
              compare: (a, b) => a.size - b.size,
            },
          ]}
        />
      </div>
    ),
    (p) =>
      example(
        `<Table
  label="Downloads"
  figures="${p.figures}"
  rows={files}
  empty="No files yet."
  columns={[
    {
      label: "Name", cell: row => row.name,
      compare: (a, b) => a.name.localeCompare(b.name),
    },
    {
      label: "Size", numeric: true, cell: row => row.size + " KB",
      compare: (a, b) => a.size - b.size,
    },
  ]}
/>`,
        p.empty
          ? 'const files: { name: string; size: number }[] = []'
          : `const files = [
${files.map((row) => `  { name: "${row.name}", size: ${row.size} },`).join('\n')}
]`,
      ),
    'Define each column with a unique label and a cell renderer. Provide compare to enable sorting. Compare the raw values, then format them in cell. Set numeric on quantity columns for end alignment. Use tabular figures to keep digits aligned across rows.',
    'Focus a sortable heading and press Enter or Space. Repeat to reverse the order.',
  ),
  Text: demo(
    {
      variant: variants,
      tone: ['normal', 'muted', 'danger'],
      numeric: ['proportional', 'tabular'],
      strong: false,
    },
    (p) => (
      <Text variant={p().variant} tone={p().tone} numeric={p().numeric} strong={p().strong}>
        Ticket 018 · ¥128.50
      </Text>
    ),
    (p) =>
      example(`<Text variant="${p.variant}" tone="${p.tone}" numeric="${p.numeric}"${flag('strong', p.strong)}>
  Ticket 018 · ¥128.50
</Text>`),
    'Use variant for a named type role, or size for the three basic sizes. Variant takes precedence. Use tabular figures for changing numbers or aligned columns. Text renders an inline span. Put it inside a heading or paragraph for document structure.',
  ),
}
