import { For, createEffect, createSignal, Loading, onSettled, type ParentProps } from 'solid-js'
import { useLocation, useNavigate } from '@solidjs/router'
import { paths, Router } from './router'
import { Command, Icon } from 'emspace'
import { options, sections } from './studio/links'
import { createStudio, Studio, useStudio } from './studio/theme'
import { trackPickerFocus } from './studio/pickerFocus'
import 'emspace/styles.css'
import 'emspace/page-scrim.css'
import './App.css'

function Header() {
  const { theme, update } = useStudio()
  const location = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = createSignal(false)
  const [mobile, setMobile] = createSignal(false)
  const dark = () => theme().scheme === 'dark'
  function find() {
    setMobile(false)
    setSearch(true)
  }
  let menu!: HTMLButtonElement
  createEffect(
    () => location.pathname + location.search,
    () => {
      setMobile(false)
    },
  )
  onSettled(() => {
    function key(event: KeyboardEvent) {
      if (event.defaultPrevented || document.querySelector('dialog[open]')) return
      if (event.key === 'Escape' && mobile()) {
        setMobile(false)
        menu.focus()
        return
      }
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey) {
        event.preventDefault()
        find()
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  })
  // Static hosts can redirect /ui to /ui/ before serving its index.html.
  const pathname = () => location.pathname.replace(/\/$/, '') || '/'
  function current(value: string) {
    return pathname() === value || (value === paths.ui() && pathname() === paths.playground())
  }
  return (
    <header class="ds-top" data-ui-page-edge="">
      <div class="ds-frame ds-nav">
        <a href={import.meta.env.BASE_URL} class="ds-brand" onClick={() => setMobile(false)}>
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
            {(link) => (
              <a
                href={link.value}
                data-parent={
                  link.value === paths.examples() && pathname() === paths.projects()
                    ? ''
                    : undefined
                }
                aria-current={current(link.value) ? 'page' : undefined}
                onClick={() => setMobile(false)}
              >
                {link.label}
              </a>
            )}
          </For>
          <a class="ds-mobile-link" href={paths.projects()} onClick={() => setMobile(false)}>
            Projects
          </a>
          <div class="ds-resources">
            <a href="https://github.com/ieuforu/emspace" target="_blank" rel="noopener noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
            <a
              href="https://www.npmjs.com/package/emspace"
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
            onClick={() => update({ scheme: dark() ? 'light' : 'dark' })}
          >
            <Icon name={dark() ? 'sun' : 'moon'} size={19} />
          </button>
          <button
            type="button"
            ref={menu}
            class="ds-mode ds-burger"
            aria-label="Navigation"
            aria-expanded={mobile() ? 'true' : 'false'}
            aria-controls="site-nav"
            onClick={() => setMobile(!mobile())}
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
  onSettled(trackPickerFocus)
  return (
    <Studio value={state}>
      <div
        class="ds-site"
        data-scheme={state.theme().scheme}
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
