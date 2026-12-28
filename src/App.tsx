import { For, createEffect, createSignal, Loading, onSettled, type ParentProps } from 'solid-js'
import { useLocation, useNavigate } from '@solidjs/router'
import { paths, Router } from './router'
import { Command } from './ui/Command'
import { Icon } from './ui/Icon'
import { options, sections } from './studio/links'
import { createStudio, Studio, useStudio } from './studio/theme'
import './ui/theme.css'
import './ui/page-scrim.css'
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
  function current(value: string) {
    return (
      location.pathname === value ||
      (value === paths.examples() && location.pathname === paths.projects()) ||
      (value === paths.ui() && location.pathname === paths.playground())
    )
  }
  return (
    <header class="ds-top" data-ui-page-edge="">
      <div class="ds-frame ds-nav">
        <a href={paths()} class="ds-brand" aria-label="Solid UI" onClick={() => setMobile(false)}>
          <svg width="34" height="34" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
            <path d="M34 6H15A12 12 0 0 0 3 18h8a4 4 0 0 1 4-4h11Zm-2 12h-9a3 3 0 0 1-3 3H9l-8 8h19a12 12 0 0 0 12-11Z" />
          </svg>
          Solid UI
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
        </nav>
        <div class="ds-nav-actions">
          <button
            class="ds-search"
            type="button"
            aria-label="Search library"
            aria-keyshortcuts={
              location.pathname === paths.projects() ? undefined : 'Meta+K Control+K'
            }
            onClick={find}
          >
            <Icon name="search" size={17} />
            <span>Search</span>
            {location.pathname === paths.projects() ? null : <kbd>⌘ K</kbd>}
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
