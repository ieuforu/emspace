import * as stylex from '@stylexjs/stylex'
import { choice } from '#ui/base'
import { createSignal } from 'solid-js'
import { Button, Card, Checkbox, Field, Icon, Input, Select, Switch, Text } from 'emspace'
import { componentLink } from '../studio/links'

export function CraftControls() {
  const [tactile, setTactile] = createSignal(false)
  const initial = {
    email: 'mai@example.com',
    frequency: 'Weekly',
    replies: true,
  }
  const [saved, setSaved] = createSignal(initial)
  const [draft, setDraft] = createSignal(initial)
  const [error, setError] = createSignal('')
  const [confirmed, setConfirmed] = createSignal(false)
  const dirty = () =>
    draft().email !== saved().email ||
    draft().frequency !== saved().frequency ||
    draft().replies !== saved().replies
  let email!: HTMLInputElement
  function edit(change: Partial<typeof initial>) {
    setDraft((current) => ({ ...current, ...change }))
    if ('email' in change) setError('')
    setConfirmed(false)
  }
  return (
    <section class="cr-study" aria-labelledby="cr-controls">
      <div class="cr-info">
        <h2 id="cr-controls">Control surfaces</h2>
        <p>
          Switch the material to see where light catches a button and where a field recedes. Edit
          the digest settings to bring the save action forward. Changes stay in this preview.
        </p>
        <label class="cr-switch">
          <Switch checked={tactile()} onChange={(e) => setTactile(e.currentTarget.checked)} />
          Tactile material
        </label>
        <a href={componentLink('Select')} class="ds-anchor">
          Select docs <Icon name="arrowRight" size={16} />
        </a>
      </div>
      <div class="cr-controls" data-material={tactile() ? 'tactile' : 'subtle'}>
        <Card tone="raised">
          <form
            aria-label="Email digest"
            novalidate
            onSubmit={(event) => {
              event.preventDefault()
              if (!email.validity.valid) {
                setError('Enter an email address, such as mai@example.com.')
                email.focus()
                return
              }
              setSaved(draft())
              setConfirmed(true)
            }}
          >
            <div class="cr-controls-row">
              <h3>
                <Text variant="heading-sm">Email digest</Text>
              </h3>
              <span role="status">
                {confirmed() && (
                  <Text variant="secondary">
                    <Icon name="check" size={16} /> Saved
                  </Text>
                )}
              </span>
            </div>
            <Field label="Send to" error={error()} required>
              {(attrs) => (
                <Input
                  {...attrs}
                  type="email"
                  autocomplete="off"
                  ref={(node) => {
                    email = node
                  }}
                  value={draft().email}
                  onInput={(e) => edit({ email: e.currentTarget.value })}
                />
              )}
            </Field>
            <Field label="Frequency">
              {(attrs) => (
                <Select
                  {...attrs}
                  value={draft().frequency}
                  onChange={(e) => edit({ frequency: e.currentTarget.value })}
                >
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                </Select>
              )}
            </Field>
            <label {...stylex.attrs(choice.label)}>
              <Checkbox
                checked={draft().replies}
                onChange={(e) => edit({ replies: e.currentTarget.checked })}
              />
              Include replies
            </label>
            <div class="cr-controls-row">
              <Button tone="secondary" disabled={!dirty()} onClick={() => edit(saved())}>
                Reset
              </Button>
              <Button type="submit" disabled={!dirty()}>
                Save changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </section>
  )
}
