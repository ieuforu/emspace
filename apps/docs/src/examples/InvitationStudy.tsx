import { createSignal, For, onCleanup } from 'solid-js'
import { Avatar, Badge, Button, Field, Icon, Input, MultiSelect, Radio } from 'emspace'

const teams = ['设计', '产品', '工程', '市场', '运营', '研究'].map((label) => ({
  label,
  value: label,
}))
const roles = ['编辑者', '只读']
const versions = ['Library only', 'With skill']
const widths = ['Auto', '390px', '320px']
type Invitation = { email: string; role: string; teams: string[] }

function Plane() {
  return (
    <svg
      class="ag-plane"
      viewBox="0 0 160 72"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linejoin="round"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path
        d="M2 49C25 69 75 61 68 39C61 19 32 49 60 58Q78 65 99 42"
        stroke-dasharray="3 5"
        opacity=".62"
      />
      <path d="M91 22L149 5L134 55L118 40L108 48L107 32Z" fill="var(--ui-tint)" />
      <path d="M107 32L149 5L113 36L108 48Z" fill="currentColor" />
      <path d="M113 36L118 40M136 61L133 66M143 58L148 63M146 50L152 51" />
    </svg>
  )
}

// Adapt the two independently generated forms to the studio's shared theme.
// Preserve their role defaults, wrapping, selection feedback and submit behavior.
function Invitation(props: { guided: boolean }) {
  const initial = () => (props.guided ? '只读' : '编辑者')
  const [role, setRole] = createSignal(initial())
  const [selected, setSelected] = createSignal<string[]>([])
  const [error, setError] = createSignal('')
  const [pending, setPending] = createSignal(false)
  const [sent, setSent] = createSignal<Invitation[]>([])
  let timer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(timer))

  function invite(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault()
    // Two requestSubmit() calls can run before Solid flushes pending().
    if (timer !== undefined) return
    const input = event.currentTarget.elements.namedItem('email') as HTMLInputElement
    const email = input.value.trim()
    let message = ''
    if (!email) message = '请填写邮箱地址。'
    else if (!input.validity.valid || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      message = '请填写有效的邮箱地址。'
    else if (sent().some((item) => item.email.toLowerCase() === email.toLowerCase()))
      message = '已向这个邮箱发送过邀请。'
    setError(message)
    if (message) {
      input.focus()
      return
    }
    const invitation = { email, role: role(), teams: selected() }
    setPending(true)
    timer = setTimeout(() => {
      setSent((previous) => [invitation, ...previous])
      input.value = ''
      setRole(initial())
      setSelected([])
      timer = undefined
      setPending(false)
    }, 1000)
  }

  return (
    <div class="ag-invite" lang="zh-CN" data-guided={props.guided ? '' : undefined}>
      <div class="ag-title">
        <div>
          <span>字间 · Type Lab</span>
          <h3>邀请项目成员</h3>
        </div>
        <Plane />
      </div>
      <form onSubmit={invite} novalidate>
        <Field label="邮箱地址" required error={error()} disabled={pending()}>
          {(attrs) => (
            <Input
              {...attrs}
              type="email"
              name="email"
              placeholder="name@example.com"
              autocomplete="off"
              onInput={() => setError('')}
            />
          )}
        </Field>
        <fieldset disabled={pending()}>
          <legend>项目角色</legend>
          <div class="ag-roles">
            <For each={roles}>
              {(option) => (
                <label>
                  <Radio
                    name="role"
                    value={option}
                    checked={role() === option}
                    onChange={() => setRole(option)}
                  />
                  <span>
                    {option}
                    <small>{option === '只读' ? '仅可查看' : '可查看和编辑'}</small>
                  </span>
                </label>
              )}
            </For>
          </div>
        </fieldset>
        <Field
          label="加入团队"
          disabled={pending()}
          detail={
            props.guided ? (
              <span role="status">
                {selected().length === 2 ? '移除后可更换' : '选填'} · {selected().length} / 2
              </span>
            ) : selected().length === 2 ? (
              '已选 2 个，可移除后更换'
            ) : (
              '选填，最多选 2 个'
            )
          }
        >
          {(attrs) => (
            <MultiSelect
              {...attrs}
              label="加入团队"
              name="teams"
              options={teams}
              value={selected()}
              onValueChange={setSelected}
              maxSelected={2}
              empty="没有匹配的团队"
              triggerLabel="切换团队列表"
              removeLabel={(team) => '移除' + team + '团队'}
              placeholder={
                props.guided
                  ? ['搜索团队', '再选一个', '已达上限'][selected().length]
                  : selected().length
                    ? ''
                    : '搜索或选择团队'
              }
            />
          )}
        </Field>
        <Button type="submit" loading={pending()} disabled={!props.guided && pending()}>
          <Icon name="mail" />
          发送邀请
        </Button>
      </form>
      <div class="ag-results">
        <strong>
          已发送邀请 <Badge>{sent().length}</Badge>
        </strong>
        <ul aria-live="polite" aria-relevant="additions">
          <For each={sent()} fallback={<li>还没有发送过邀请</li>}>
            {(entry) => (
              <li class="ag-person">
                <Avatar name={entry.email} decorative />
                <div>
                  <strong>{entry.email}</strong>
                  <div>
                    {entry.role} · {entry.teams.join('、') || '未加入团队'}
                  </div>
                </div>
              </li>
            )}
          </For>
        </ul>
      </div>
    </div>
  )
}

export function InvitationStudy() {
  const [width, setWidth] = createSignal(widths[0])
  const [version, setVersion] = createSignal(versions[1])
  return (
    <section class="ag-study" aria-labelledby="ag-study">
      <div class="ag-header">
        <div class="ag-intro">
          <h2 id="ag-study">One brief, two invitations</h2>
          <p>
            Two agents built the same form. Only one had the skill. Try both versions here with a
            sample address. No email leaves this page.
          </p>
        </div>
        <div class="ag-toggles ag-width" role="group" aria-label="Preview width">
          <For each={widths}>
            {(w) => (
              <Button
                size="sm"
                tone="ghost"
                aria-pressed={width() === w ? 'true' : 'false'}
                onClick={() => setWidth(w)}
              >
                {w}
              </Button>
            )}
          </For>
        </div>
        <div class="ag-toggles ag-version" role="group" aria-label="Invitation version">
          <For each={versions}>
            {(v) => (
              <Button
                size="sm"
                tone="ghost"
                aria-pressed={version() === v ? 'true' : 'false'}
                onClick={() => setVersion(v)}
              >
                {v}
              </Button>
            )}
          </For>
        </div>
      </div>
      <div class="ag-comparison" style={{ '--ag-width': width() === 'Auto' ? '100%' : width() }}>
        <For each={versions}>
          {(v, i) => (
            <div
              class="ag-example"
              role="group"
              aria-label={v}
              data-active={version() === v ? '' : undefined}
            >
              <div class="ag-caption">
                <span>{i() ? 'B' : 'A'}</span>
                {v}
              </div>
              <Invitation guided={v === versions[1]} />
            </div>
          )}
        </For>
      </div>
      <p class="ag-note">
        Focus a send button and press Enter. The first version disables the button while sending,
        which drops keyboard focus. The second uses <code>loading</code> alone to keep focus in
        place.
      </p>
    </section>
  )
}
