import { For, createEffect, createSignal, Loading, onSettled, type ParentProps } from 'solid-js'
import { useLocation, useNavigate } from '@solidjs/router'
import { version } from '../../../packages/ui/package.json'
import { paths, Router } from './router'
import { Command, Icon } from 'emspace'
import { options, sections } from './studio/links'
import { createStudio, Studio, useStudio } from './studio/theme'
import { trackPickerFocus } from '#ui/pickerFocus'
import 'emspace/styles.css'
import 'emspace/page-scrim.css'
import './App.css'

function Header() {
  const { theme, toggleTheme } = useStudio()
  const location = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = createSignal(false)
  const [expanded, setExpanded] = createSignal<string>()
  const mobile = () => expanded() === 'site-nav'
  const dark = () => theme().scheme === 'dark'
  const close = () => setExpanded(undefined)
  function toggle(id: string) {
    setExpanded((prev) => (prev === id ? undefined : id))
  }
  function find() {
    close()
    setSearch(true)
  }
  let header!: HTMLElement
  createEffect(() => location.pathname + location.search, close)
  onSettled(() => {
    const compact = matchMedia('(max-width: 960px)')
    function layoutChanged() {
      // A new trigger can be activated before the media query event arrives.
      if (expanded() && mobile() !== compact.matches) close()
    }
    function dismiss(event: Event) {
      if (!expanded() || !(event.target instanceof Element)) return
      const container = mobile()
        ? header
        : header.querySelector('.ds-nav-group:has([aria-expanded="true"])')
      if (!container?.contains(event.target)) close()
    }
    function key(event: KeyboardEvent) {
      if (event.defaultPrevented || document.querySelector('dialog[open]')) return
      if (event.key === 'Escape' && expanded()) {
        header.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus()
        close()
        return
      }
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey) {
        event.preventDefault()
        find()
      }
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', dismiss, true)
    document.addEventListener('focusin', dismiss)
    compact.addEventListener('change', layoutChanged)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', dismiss, true)
      document.removeEventListener('focusin', dismiss)
      compact.removeEventListener('change', layoutChanged)
    }
  })
  // Static hosts can redirect /ui to /ui/ before serving its index.html.
  const pathname = () => location.pathname.replace(/\/$/, '') || '/'
  function current(value: string) {
    return pathname() === value || (value === paths.ui() && pathname() === paths.playground())
  }
  function navLink(link: { label: string; value: string }) {
    return (
      <a href={link.value} aria-current={current(link.value) ? 'page' : undefined} onClick={close}>
        {link.label}
      </a>
    )
  }
  return (
    <header ref={header} class="ds-top" data-ui-page-edge="">
      <div class="ds-frame ds-nav">
        <a href={import.meta.env.BASE_URL} class="ds-brand" onClick={close}>
          <img
            class="ds-mark"
            src={import.meta.env.BASE_URL + 'brand/emspace.svg'}
            alt=""
            width="24"
            height="24"
          />
          <img
            class="ds-wordmark"
            src={import.meta.env.BASE_URL + 'brand/wordmark.svg'}
            alt="Emspace"
            width="94"
            height="20"
          />
        </a>
        <nav
          aria-label="Main"
          id="site-nav"
          class="ds-links"
          data-open={mobile() ? 'true' : 'false'}
        >
          <For each={sections}>
            {(section) =>
              section.links ? (
                <div class="ds-nav-group">
                  <button
                    type="button"
                    aria-expanded={expanded() === section.id ? 'true' : 'false'}
                    aria-controls={section.id}
                    onClick={() => toggle(section.id)}
                  >
                    {section.label}
                    <Icon name="chevronDown" size={14} />
                  </button>
                  <div class="ds-nav-panel" id={section.id}>
                    <For each={section.links}>{navLink}</For>
                  </div>
                </div>
              ) : (
                navLink(section)
              )
            }
          </For>
          <div class="ds-resources">
            <a href="https://github.com/ieuforu/emspace" target="_blank" rel="noopener noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
            <a
              href={'https://www.npmjs.com/package/emspace/v/' + version}
              target="_blank"
              rel="noopener noreferrer"
            >
              npm <span aria-hidden="true">↗</span>
            </a>
          </div>
        </nav>
        <div class="ds-nav-actions">
          <button
            class="ds-search"
            type="button"
            aria-label="Search library"
            aria-keyshortcuts={pathname() === paths.projects() ? undefined : 'Meta+K Control+K'}
            onClick={find}
          >
            <Icon name="search" size={17} />
            <span>Search</span>
            {pathname() === paths.projects() ? null : <kbd>⌘ K</kbd>}
          </button>
          <button
            type="button"
            class="ds-mode"
            aria-label={dark() ? 'Light mode' : 'Dark mode'}
            onClick={toggleTheme}
          >
            <Icon name={dark() ? 'sun' : 'moon'} size={19} />
          </button>
          <button
            type="button"
            class="ds-mode ds-burger"
            aria-label="Navigation"
            aria-expanded={mobile() ? 'true' : 'false'}
            aria-controls="site-nav"
            onClick={(event) => {
              if (!mobile() && event.detail === 0) {
                // In compact mode the links precede their trigger in the tab order.
                requestAnimationFrame(() => {
                  if (mobile()) header.querySelector<HTMLAnchorElement>('#site-nav a')?.focus()
                })
              }
              toggle('site-nav')
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d={mobile() ? 'm4 4 12 12M4 16 16 4' : 'M2 6.5h16M2 13.5h16'} />
            </svg>
          </button>
        </div>
      </div>
      <Command
        open={search()}
        onClose={() => setSearch(false)}
        title="Search library"
        placeholder="Find a component or page…"
        options={options}
        onSelect={(path) => navigate(path)}
      />
    </header>
  )
}

function Shell(props: ParentProps) {
  const state = createStudio()
  onSettled(() => trackPickerFocus(document, '[data-picker]'))
  return (
    <Studio value={state}>
      <div
        class="ds-site"
        data-dark={state.theme().scheme === 'dark' ? '' : undefined}
        data-swapping={state.swapping() ? '' : undefined}
      >
        <Header />
        <Loading fallback={<main class="ds-frame">Loading…</main>}>{props.children}</Loading>
      </div>
    </Studio>
  )
}

export default function App() {
  return <Router>{Shell}</Router>
}
