import * as stylex from '@stylexjs/stylex'
import {
  Command as Root,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@ui-sdk/solid/command'
import { For, onSettled } from 'solid-js'
import type { CommandProps } from './Command'
import { Icon } from './Icon'
import { control, feedback, field } from './base'
import { search } from './search.stylex'

type Props = Pick<CommandProps, 'title' | 'placeholder' | 'options' | 'onSelect'> & {
  initialQuery?: string
}

export default function CommandContent(props: Props) {
  let input!: HTMLInputElement
  onSettled(() => {
    // Only restore focus lost with the loading field. Respect Tab to Close or browser chrome.
    const doc = input.ownerDocument
    if (doc.hasFocus() && doc.activeElement === doc.body) input.focus({ preventScroll: true })
  })
  return (
    <Root
      defaultQuery={props.initialQuery}
      filter="contains"
      autoHighlight
      loop
      onAction={(value) => props.onSelect(value)}
    >
      <div {...stylex.attrs(search.field)}>
        <CommandInput
          ref={(el) => {
            input = el
          }}
          autofocus
          autocomplete="off"
          aria-label={props.title}
          placeholder={props.placeholder}
          data-focus-ring="single"
          {...stylex.attrs(control.base, feedback.paint, field.sizing, field.base, search.command)}
        />
        <Icon name="search" xstyle={search.magnifier} size={16} />
      </div>
      <CommandEmpty>
        <div {...stylex.attrs(search.empty)}>No results</div>
      </CommandEmpty>
      <CommandList aria-label={props.title} {...stylex.attrs(search.options, search.commands)}>
        <For each={props.options}>
          {(item) => {
            // Preserve searches spanning the label and its hint, e.g. "Alert Feedback".
            const label = () => (item.hint ? item.label + ' ' + item.hint : item.label)
            return (
              <CommandItem
                value={item.value}
                label={label()}
                disabled={item.disabled}
                aria-label={label()}
                class={(state) =>
                  stylex.attrs(
                    search.option,
                    search.commandOption,
                    state.disabled && search.disabledOption,
                    state.highlighted && search.active,
                  ).class
                }
              >
                {item.label}
                {item.hint ? <span {...stylex.attrs(search.hint)}>{item.hint}</span> : null}
              </CommandItem>
            )
          }}
        </For>
      </CommandList>
    </Root>
  )
}
