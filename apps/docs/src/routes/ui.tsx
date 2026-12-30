import { createMemo, createEffect, For } from 'solid-js'
import { useLocation, useNavigate } from '@solidjs/router'
import { catalog, Specimen } from '../catalog'
import { paths } from '../router'
import { Page } from '../studio/Page'
import { componentLink } from '../studio/links'
import { Icon } from 'emspace'

const groups = Array.from(new Set(catalog.map((item) => item.group))).map((name) => ({
  name,
  items: catalog.filter((item) => item.group === name),
}))

export default function Components() {
  const location = useLocation()
  const navigate = useNavigate()
  const current = createMemo(
    () => catalog.find((item) => item.name === location.query.component) ?? catalog[0],
  )
  let list!: HTMLElement
  createEffect(
    () => current().name,
    (name) => {
      const link = list.querySelector<HTMLAnchorElement>('a[href="' + componentLink(name) + '"]')
      if (!link || !list.clientHeight) return
      const y = link.offsetTop
      if (y < list.scrollTop || y + link.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = y - (list.clientHeight - link.offsetHeight) / 2
    },
  )
  return (
    <div class="ds-frame ds-guide">
      <nav ref={list} class="ds-list" aria-label="Component directory">
        <div class="ds-list-head">
          Components <span>{catalog.length}</span>
        </div>
        <a href={paths.playground()} class="ds-to-playground">
          <Icon name="layers" size={16} />
          Playground
        </a>
        <For each={groups}>
          {(group) => (
            <div class="ds-list-group">
              <div class="ds-category">{group.name}</div>
              <For each={group.items}>
                {(item) => (
                  <a
                    href={componentLink(item.name)}
                    aria-current={current().name === item.name ? 'page' : undefined}
                  >
                    {item.name}
                  </a>
                )}
              </For>
            </div>
          )}
        </For>
      </nav>
      <nav class="ds-mobile-directory" aria-label="Quick navigation">
        <select
          data-picker=""
          aria-label="Choose component"
          value={current().name}
          onChange={(e) => navigate(componentLink(e.currentTarget.value))}
        >
          <For each={groups}>
            {(group) => (
              <optgroup label={group.name}>
                <For each={group.items}>
                  {(item) => <option value={item.name}>{item.name}</option>}
                </For>
              </optgroup>
            )}
          </For>
        </select>
        <a href={paths.playground()} class="ds-anchor">
          Playground <Icon name="arrowRight" size={14} />
        </a>
      </nav>
      <Page
        title={current().name}
        category={'Components  /  ' + current().group}
        description={current().description}
      >
        <Specimen name={current().name} />
      </Page>
    </div>
  )
}
