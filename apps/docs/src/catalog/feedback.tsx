import { createSignal } from 'solid-js'
import {
  Alert,
  Avatar,
  Button,
  ButtonLink,
  EmptyMessage,
  Icon,
  Progress,
  Skeleton,
  Spinner,
  Text,
  Toast,
  createToaster,
} from 'emspace'
import { demo, example, flag } from './spec'

const notices = {
  neutral: ['Preview mode', 'Only you can see these changes.'],
  info: ['Update available', 'Restart the app to install the latest version.'],
  success: ['Backup complete', 'All 12 files are safely stored.'],
  warning: ['Storage almost full', 'You have 120 MB of space left.'],
  danger: ['Upload failed', 'Check your connection and try again.'],
}

export const feedback = {
  Alert: demo(
    {
      tone: ['neutral', 'info', 'success', 'warning', 'danger'],
      variant: ['outline', 'soft'],
      title: true,
      indicator: true,
      actionsPlacement: ['auto', 'end', 'bottom'],
      dismissible: true,
      role: ['note', 'status', 'alert'],
    },
    (p) => {
      const [hidden, hide] = createSignal(false)
      return (
        <div class="cat-wide">
          {p().dismissible && hidden() ? (
            <Button size="sm" tone="secondary" onClick={() => hide(false)}>
              Show notice
            </Button>
          ) : (
            <Alert
              tone={p().tone}
              variant={p().variant}
              role={p().role}
              title={p().title ? notices[p().tone][0] : undefined}
              indicator={p().indicator ? undefined : false}
              actionsPlacement={p().actionsPlacement}
              actions={
                p().dismissible && (
                  <Button size="sm" tone="secondary" onClick={() => hide(true)}>
                    Dismiss
                  </Button>
                )
              }
            >
              {notices[p().tone][1]}
            </Alert>
          )}
        </div>
      )
    },
    (p) => {
      const alert = `<Alert
  tone="${p.tone}"
  variant="${p.variant}"
  role="${p.role}"${
    p.title
      ? `
  title="${notices[p.tone][0]}"`
      : ''
  }${p.indicator ? '' : '\n  indicator={false}'}${
    p.dismissible
      ? `
  actionsPlacement="${p.actionsPlacement}"
  actions={<Button size="sm" tone="secondary" onClick={() => hide(true)}>Dismiss</Button>}`
      : ''
  }
>
  ${notices[p.tone][1]}
</Alert>`
      return p.dismissible
        ? example(
            `hidden() ? (
  <Button size="sm" tone="secondary" onClick={() => hide(false)}>Show notice</Button>
) : (
  ${alert.replaceAll('\n', '\n  ')}
)`,
            'const [hidden, hide] = createSignal(false)',
          )
        : example(alert)
    },
    'Use note for static messages, status for routine updates and alert for urgent problems. Tone is independent of announcement priority. Actions move below the message when space runs out. Choose bottom for longer messages or multiple actions.',
  ),
  EmptyMessage: demo(
    { icon: true, title: true, action: true },
    (p) => (
      <EmptyMessage
        icon={p().icon && <Icon name="search" size={22} />}
        title={p().title ? 'No matching files' : undefined}
        description="Try a different keyword or remove a filter."
        actions={
          p().action && (
            <ButtonLink href="?component=Table" size="sm" tone="secondary">
              Browse all files
            </ButtonLink>
          )
        }
      />
    ),
    (p) =>
      example(`<EmptyMessage${p.icon ? '\n  icon={<Icon name="search" size={22} />}' : ''}${p.title ? '\n  title="No matching files"' : ''}
  description="Try a different keyword or remove a filter."${
    p.action
      ? `
  actions={
    <ButtonLink href="?component=Table" size="sm" tone="secondary">
      Browse all files
    </ButtonLink>
  }`
      : ''
  }
/>`),
    'Use an empty message once loading has finished. Explain what would normally appear here and offer a way to reach it. Omit the icon or action in a compact view.',
  ),
  Progress: demo(
    { value: { min: 0, max: 24, start: 15 } },
    (p) => (
      <div class="cat-narrow cat-stack">
        <div class="cat-between">
          <Text strong>{p().value === 24 ? 'Upload complete' : 'Uploading'}</Text>
          <Text tone="muted" size="sm">
            {p().value} / 24 files
          </Text>
        </div>
        <Progress
          value={p().value}
          max={24}
          label="Files uploaded"
          aria-valuetext={p().value + ' of 24 files'}
        />
      </div>
    ),
    (p) =>
      example(
        `<Progress label="Files uploaded" value={${p.value}} max={24} aria-valuetext="${p.value} of 24 files" />`,
      ),
    'Express value and max in the same units. The default maximum is 100. Give the bar an accessible label and show the exact amount in text when it helps people estimate the remaining work.',
  ),
  Skeleton: demo(
    { round: true, loading: true },
    (p) => (
      <div class="cat-row cat-profile" aria-busy={p().loading ? 'true' : 'false'}>
        {p().loading ? (
          <>
            <div class="cat-thumb">
              <Skeleton round={p().round} />
            </div>
            <div class="cat-stack">
              <Skeleton />
              <div style={{ width: '68%' }}>
                <Skeleton />
              </div>
            </div>
          </>
        ) : (
          <>
            <Avatar name="Mei Chen" decorative />
            <div class="cat-pair">
              <Text strong>Mei Chen</Text>
              <Text tone="muted" size="sm">
                Designer
              </Text>
            </div>
          </>
        )}
      </div>
    ),
    (p) =>
      example(
        `<div aria-busy={loading ? "true" : "false"} style={{ display: "flex", gap: "12px", "align-items": "center" }}>
  {loading ? (
    <>
      <div style={{ width: "2.25rem", "flex-shrink": 0 }}><Skeleton${flag('round', p.round)} /></div>
      <div style={{ width: "8rem", "min-width": 0, display: "grid", gap: "8px" }}>
        <Skeleton />
        <div style={{ width: "68%" }}><Skeleton /></div>
      </div>
    </>
  ) : (
    <>
      <Avatar name="Mei Chen" decorative />
      <div style={{ display: "grid" }}>
        <Text strong>Mei Chen</Text>
        <Text tone="muted" size="sm">Designer</Text>
      </div>
    </>
  )}
</div>`,
        `const loading = ${p.loading}`,
      ),
    'Match the dimensions of the content you expect. Use round for a portrait and a width-constrained block for each line of text. The placeholders are hidden from screen readers. Put aria-busy on the group.',
  ),
  Spinner: demo(
    { size: { min: 12, max: 48, start: 20 }, caption: true },
    (p) => (
      <div class="cat-row">
        <Spinner size={p().size} label={p().caption ? undefined : 'Syncing files'} />
        {p().caption && <Text tone="muted">Syncing files…</Text>}
      </div>
    ),
    (p) =>
      example(
        p.caption
          ? `<div style={{ display: "flex", gap: "10px", "align-items": "center" }}>
  <Spinner size={${p.size}} />
  <Text tone="muted">Syncing files…</Text>
</div>`
          : `<Spinner size={${p.size}} label="Syncing files" />`,
      ),
    'A label gives a standalone spinner a status role. Omit it when adjacent text already conveys the same information. Use Progress when you know how much work remains.',
  ),
  Toast: demo(
    {
      duration: ['4 seconds', '8 seconds', 'Until dismissed'],
      message: ['Changes saved', 'Link copied', 'File restored'],
    },
    (p) => {
      const toaster = createToaster()
      return (
        <>
          <Button onClick={() => toaster.show(p().message, durationMs(p().duration))}>
            Show toast
          </Button>
          <Toast toaster={toaster} />
        </>
      )
    },
    (p) =>
      example(
        `<>
  <Button onClick={() => toaster.show("${p.message}", ${durationMs(p.duration)})}>
    Show toast
  </Button>
  <Toast toaster={toaster} />
</>`,
        'const toaster = createToaster()',
      ),
    'Mount Toast once beside the actions that use it. Call show with a message and a duration in milliseconds. A new message replaces the previous one. Pass 0 to keep it visible until dismissed.',
    'Tab to the close button and press Enter or Space. The timer pauses during focus, hover or while the page is hidden.',
  ),
}

function durationMs(duration: string) {
  return duration === 'Until dismissed' ? 0 : Number.parseInt(duration, 10) * 1000
}
