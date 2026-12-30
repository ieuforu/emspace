import * as stylex from '@stylexjs/stylex'
import { For } from 'solid-js'
import {
  Combobox,
  ComboboxInput,
  ComboboxClear,
  ComboboxItem,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxList,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxTrigger,
} from '@ui-sdk/solid/combobox'
import { Icon } from './Icon'
import type { ComboOption } from './Combobox'
import { control, feedback, field, popover } from './base'
import { selectControl } from './selectControl.stylex'
import { search } from './search.stylex'
import { color, font, radius, space } from './tokens.stylex'

const styles = stylex.create({
  field: {
    display: 'flex',
    alignItems: 'center',
    gap: space.xs,
    flexWrap: 'wrap',
    width: '100%',
    paddingBlock: 'clamp(0.125rem, (var(--ui-control-height) - 1.5rem) / 2, 0.25rem)',
    paddingInlineStart: space.xs,
    // Match the center of the Combobox chevron while retaining the larger touch target.
    paddingInlineEnd: `max(${space.xs}, ${space.fieldInset} + 8px - var(--select-target) / 2)`,
    ':is([data-disabled])': { opacity: 0.55 },
  },
  // The trigger and search field wrap together, even between two chip widths.
  entry: {
    display: 'flex',
    flex: `1 1 calc(5rem + var(--select-target) + ${space.xs})`,
    alignItems: 'center',
    minWidth: 0,
    gap: space.xs,
  },
  clearable: { flexBasis: `calc(5rem + 2 * (var(--select-target) + ${space.xs}))` },
  input: {
    textOverflow: { default: 'ellipsis', ':focus': 'clip' },
    flex: 1,
    paddingBlock: 0,
    width: 0,
    minWidth: 0,
    font: 'inherit',
    fontSize: { default: '1rem', '@media (pointer:fine)': font.control },
    paddingInlineStart: `calc(${space.fieldInset} - ${space.xs})`,
    paddingInlineEnd: space.xs,
    minHeight: '1.5rem',
    outline: 'none',
    borderWidth: 0,
    backgroundColor: 'transparent',
    color: { default: color.text, '::placeholder': color.muted },
    '::placeholder': { opacity: 1 },
  },
  chip: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.hair,
    maxWidth: '100%',
    paddingInlineStart: space.sm,
    borderRadius: radius.sm,
    backgroundColor: color.tint,
    color: color.text,
    fontSize: font.sm,
    overflowWrap: 'anywhere',
    ':is([data-highlighted],:focus)': { outline: '2px solid ' + color.accent },
  },
  chipIcon: { color: 'inherit' },
  content: { width: 'var(--anchor-width)', borderRadius: radius.md },
  list: {
    maxHeight: `calc(min(16rem, var(--available-height, 45dvh)) - 2 * ${space.icon})`,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    margin: 0,
  },
  option: { ':is([data-disabled])': { opacity: 0.5, cursor: 'not-allowed' } },
})
export type MultiSelectProps = {
  label: string
  options: readonly ComboOption[]
  value: readonly string[]
  onValueChange: (values: string[]) => void
  placeholder?: string
  empty?: string
  triggerLabel?: string
  clearable?: boolean
  clearLabel?: string
  removeLabel?: (label: string) => string
  disabled?: boolean
  maxSelected?: number
  name?: string
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: 'true' | 'false'
  xstyle?: stylex.StyleXStyles
}
export function MultiSelect(props: MultiSelectProps) {
  const label = (key: string) => props.options.find((item) => item.value === key)?.label ?? key
  return (
    <Combobox<string, true>
      multiple
      value={[...props.value]}
      onValueChange={(values) => props.onValueChange(values)}
      disabled={props.disabled}
      name={props.name}
      maxSelected={props.maxSelected}
      itemToLabel={label}
      filter="contains"
      autoHighlight="always"
    >
      <ComboboxChips
        data-disabled={props.disabled ? '' : undefined}
        aria-invalid={props['aria-invalid']}
        {...stylex.attrs(
          control.base,
          feedback.paint,
          field.base,
          selectControl.field,
          styles.field,
          props.xstyle,
        )}
      >
        <For each={props.value}>
          {(key) => (
            <ComboboxChip value={key} {...stylex.attrs(styles.chip)}>
              <span {...stylex.attrs(selectControl.label)}>{label(key)}</span>
              <ComboboxChipRemove
                aria-label={props.removeLabel?.(label(key)) ?? 'Remove ' + label(key)}
                {...stylex.attrs(control.focus, selectControl.icon, styles.chipIcon)}
              >
                <Icon name="close" size={14} />
              </ComboboxChipRemove>
            </ComboboxChip>
          )}
        </For>
        <div {...stylex.attrs(styles.entry, props.clearable && styles.clearable)}>
          <ComboboxInput
            id={props.id}
            aria-label={props.label}
            aria-invalid={props['aria-invalid']}
            aria-describedby={props['aria-describedby']}
            placeholder={props.placeholder ?? 'Search…'}
            {...stylex.attrs(styles.input)}
          />
          {props.clearable && !props.disabled ? (
            <ComboboxClear
              aria-label={props.clearLabel ?? 'Clear ' + props.label}
              {...stylex.attrs(control.focus, selectControl.icon)}
            >
              <Icon name="close" size={14} />
            </ComboboxClear>
          ) : null}
          <ComboboxTrigger
            aria-label={props.triggerLabel ?? 'Show ' + props.label}
            {...stylex.attrs(control.focus, selectControl.icon)}
          >
            <Icon name="chevronsUpDown" size={16} />
          </ComboboxTrigger>
        </div>
      </ComboboxChips>
      <ComboboxContent
        align="start"
        sideOffset={4}
        {...stylex.attrs(popover.surface, popover.popup, search.options, styles.content)}
      >
        <ComboboxEmpty>
          <div {...stylex.attrs(search.option, search.emptyRow)}>{props.empty ?? 'No results'}</div>
        </ComboboxEmpty>
        <ComboboxList aria-label={props.label} {...stylex.attrs(styles.list)}>
          <For each={props.options}>
            {(item) => (
              <ComboboxItem
                value={item.value}
                label={item.label}
                keywords={item.hint ? [item.hint] : undefined}
                class={(state) =>
                  stylex.attrs(
                    search.option,
                    selectControl.option,
                    styles.option,
                    state.highlighted && search.active,
                  ).class
                }
              >
                <span aria-hidden="true" {...stylex.attrs(selectControl.checkSlot)}>
                  {props.value.includes(item.value) ? (
                    <Icon name="check" size={16} weight="bold" xstyle={selectControl.check} />
                  ) : null}
                </span>
                <span {...stylex.attrs(selectControl.label)}>{item.label}</span>
                {item.hint ? (
                  <span {...stylex.attrs(search.hint, selectControl.hint)}>{item.hint}</span>
                ) : null}
              </ComboboxItem>
            )}
          </For>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
