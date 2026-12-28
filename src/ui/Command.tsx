import * as stylex from '@stylexjs/stylex'
import { Errored, lazy, Loading } from 'solid-js'
import type { ComboOption } from './Combobox'
import { Dialog, type DialogProps } from './Dialog'
import { Icon } from './Icon'
import { Input } from './Input'
import { search } from './search.stylex'

const CommandContent = lazy(() => import('./CommandContent'))

export type CommandProps = Omit<DialogProps, 'children'> & {
  options: readonly ComboOption[]
  onSelect: (value: string) => void
  placeholder?: string
}

export function Command(props: CommandProps) {
  return (
    <Dialog
      title={props.title}
      open={props.open}
      onClose={props.onClose}
      closeLabel={props.closeLabel}
      xstyle={props.xstyle}
    >
      <Palette {...props} />
    </Dialog>
  )
}

function Palette(props: CommandProps) {
  // The native dialog opens synchronously. Keep text typed during the first import.
  let pending: HTMLInputElement | undefined
  const placeholder = () => props.placeholder ?? 'Search commands…'
  return (
    <Errored fallback={() => <div role="alert">Could not load commands. Reload to try again.</div>}>
      <Loading
        fallback={
          <>
            <div {...stylex.attrs(search.field)}>
              <Input
                ref={(el) => {
                  pending = el
                }}
                autofocus
                autocomplete="off"
                aria-label={props.title}
                aria-busy="true"
                placeholder={placeholder()}
                xstyle={search.command}
              />
              <Icon name="search" xstyle={search.magnifier} size={16} />
            </div>
            <div
              role="status"
              {...stylex.attrs(
                search.options,
                search.commands,
                search.loading(props.options.length),
              )}
            >
              <div {...stylex.attrs(search.empty)}>Loading commands…</div>
            </div>
          </>
        }
      >
        <CommandContent
          title={props.title}
          options={props.options}
          placeholder={placeholder()}
          initialQuery={pending?.value}
          onSelect={(value) => {
            props.onClose()
            props.onSelect(value)
          }}
        />
      </Loading>
    </Errored>
  )
}
