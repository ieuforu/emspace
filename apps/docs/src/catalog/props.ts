import type { ComponentName } from './directory'

type UI = typeof import('emspace')
type Property<K extends ComponentName> = keyof Parameters<UI[K]>[0] & string
type Row<K extends ComponentName> = readonly [prop: Property<K>, type: string, initial?: string]

// Keep the short reference tied to the public components. A removed or renamed
// property fails the build instead of silently leaving a stale documentation row.
const loading = ['loading', 'boolean', 'false'] as const
const disabled = ['disabled', 'boolean', 'false'] as const
const required = ['required', 'boolean', 'false'] as const
const label = ['label', 'string', 'Required'] as const
const name = ['name', 'string'] as const
const placeholder = ['placeholder', 'string'] as const
const selectValue = ['onValueChange', '(value: string) => void', 'Required'] as const
const size = ['size', "'sm' | 'md' | 'lg'", "'md'"] as const
const tone = "'primary' | 'secondary' | 'outline' | 'ghost'"
const buttonLayout = [
  ['pill', 'boolean', 'Theme'],
  ['block', 'boolean', 'false'],
  ['opticallyAlign', "'start' | 'end'"],
] as const
const choice = [
  ['checked', 'boolean', 'false'],
  ['onChange', 'Change handler'],
  name,
  disabled,
  required,
] as const
const modal = [
  ['open', 'boolean', 'Required'],
  ['onClose', '() => void', 'Required'],
  ['title', 'string', 'Required'],
  ['closeLabel', 'string', "'Close'"],
] as const
const options = ['options', 'readonly ComboOption[]', 'Required'] as const

export const properties = {
  Button: [
    ['tone', tone, "'primary'"],
    size,
    ...buttonLayout,
    loading,
    ['type', "'button' | 'submit' | 'reset'", "'button'"],
    disabled,
  ],
  ButtonLink: [
    ['href', 'string', 'Required'],
    ['tone', tone, "'primary'"],
    size,
    ...buttonLayout,
    ['external', 'boolean', 'false'],
    disabled,
  ],
  IconButton: [
    ['icon', 'IconName', 'Required'],
    label,
    ['tone', tone, "'ghost'"],
    size,
    loading,
    disabled,
  ],
  Input: [
    ['type', "'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'", "'text'"],
    placeholder,
    name,
    disabled,
    required,
  ],
  Textarea: [
    ['rows', 'number', '4'],
    ['maxlength', 'number'],
    placeholder,
    name,
    disabled,
    required,
  ],
  Checkbox: [...choice, ['indeterminate', 'boolean', 'false']],
  Radio: [['value', 'string'], ...choice],
  Switch: choice,
  Select: [
    ['value', 'string'],
    ['onChange', 'Change handler'],
    name,
    ['multiple', 'boolean', 'false'],
    disabled,
  ],
  Combobox: [
    label,
    options,
    ['value', 'string'],
    selectValue,
    ['placeholder', 'string', "'Search…'"],
    ['empty', 'string', "'No results'"],
    disabled,
  ],
  MultiSelect: [
    label,
    options,
    ['value', 'readonly string[]', 'Required'],
    ['onValueChange', '(values: string[]) => void', 'Required'],
    ['maxSelected', 'number'],
    ['placeholder', 'string', "'Search…'"],
    ['empty', 'string', "'No results'"],
    ['triggerLabel', 'string', "'Show ' + label"],
    ['removeLabel', '(label: string) => string', "label => 'Remove ' + label"],
    name,
    disabled,
  ],
  ContextMenu: [
    label,
    ['items', 'readonly (MenuItem | MenuGroup)[]', 'Required'],
    ['children', 'JSX.Element', 'Required'],
    disabled,
  ],
  Resizable: [
    label,
    ['first', 'JSX.Element', 'Required'],
    ['second', 'JSX.Element', 'Required'],
    ['orientation', "'horizontal' | 'vertical' | 'auto'", "'horizontal'"],
    ['defaultSize', 'number', '40'],
    ['minSize', 'number', '20'],
    ['snapToCenter', 'boolean', 'false'],
    ['collapsible', 'boolean', 'false'],
    disabled,
    ['onSizeChange', '(percent: number) => void'],
  ],
  DatePicker: [
    label,
    ['value', 'string'],
    selectValue,
    ['min', 'string'],
    ['max', 'string'],
    name,
    ['triggerShowIcon', 'boolean', 'true'],
    ['placeholder', 'string', "'Select date'"],
    disabled,
  ],
  Slider: [
    ['value', 'number'],
    ['min', 'number', '0'],
    ['max', 'number', '100'],
    ['step', "number | 'any'", '1'],
    ['list', 'string'],
    ['onInput', 'Input handler'],
    disabled,
  ],
  Field: [
    label,
    ['children', '(control: FieldControl) => JSX.Element', 'Required'],
    ['id', 'string', 'Generated'],
    ['description', 'string'],
    ['error', 'string'],
    ['detail', 'JSX.Element'],
    required,
    disabled,
  ],
  Label: [
    ['for', 'string'],
    ['children', 'JSX.Element'],
  ],
  Avatar: [
    ['name', 'string', 'Required'],
    ['src', 'string'],
    ['size', 'number', '2.25rem'],
    ['small', 'boolean', 'false'],
    ['icon', 'JSX.Element'],
    ['overflowCount', 'number'],
    ['decorative', 'boolean', 'false'],
  ],
  Badge: [
    size,
    ['variant', "'soft' | 'outline' | 'solid'", "'soft'"],
    ['pill', 'boolean', 'false'],
    ['dot', 'boolean', 'false'],
    ['align', "'box' | 'text'", "'box'"],
    ['tone', "'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger'", "'neutral'"],
  ],
  Card: [
    ['tone', "'inset' | 'raised'", "'inset'"],
    ['pad', 'boolean', 'false'],
  ],
  CodeBlock: [
    ['children', 'string', 'Required'],
    ['language', 'string'],
    ['title', 'string'],
    ['wrap', 'boolean', 'false'],
    ['copyable', 'boolean', 'true'],
  ],
  Icon: [
    ['name', 'IconName', 'Required'],
    ['size', 'number', '18'],
    ['label', 'string'],
    ['weight', "'regular' | 'medium' | 'bold'", "'medium'"],
    ['filled', 'boolean', 'false'],
  ],
  Separator: [
    ['vertical', 'boolean', 'false'],
    ['decorative', 'boolean', 'false'],
  ],
  Table: [
    label,
    ['rows', 'readonly T[]', 'Required'],
    ['columns', 'readonly TableColumn<T>[]', 'Required'],
    ['figures', "'tabular' | 'proportional'", "'tabular'"],
    ['empty', 'JSX.Element', "'No results'"],
  ],
  Text: [
    ['variant', "TypeRole | 'code' | 'label'"],
    size,
    ['tone', "'normal' | 'muted' | 'danger'", "'normal'"],
    ['numeric', "'proportional' | 'tabular'"],
    ['strong', 'boolean', 'false'],
  ],
  Alert: [
    ['tone', "'info' | 'neutral' | 'success' | 'warning' | 'danger'", "'info'"],
    ['variant', "'soft' | 'outline'", "'soft'"],
    ['indicator', 'JSX.Element | false', 'Tone icon'],
    ['actions', 'JSX.Element'],
    ['actionsPlacement', "'auto' | 'end' | 'bottom'", "'auto'"],
    ['title', 'string'],
    ['role', "'note' | 'status' | 'alert'", "'note'"],
  ],
  Progress: [
    label,
    ['value', 'number', 'Required'],
    ['max', 'number', '100'],
    ['aria-valuetext', 'string'],
  ],
  Skeleton: [['round', 'boolean', 'false']],
  Spinner: [
    ['label', 'string'],
    ['size', 'number', '18'],
  ],
  Toast: [['toaster', 'ReturnType<typeof createToaster>', 'Required']],
  Command: [
    ...modal,
    options,
    ['onSelect', '(value: string) => void', 'Required'],
    ['placeholder', 'string', "'Search commands…'"],
  ],
  Dialog: modal,
  Drawer: modal,
  Menu: [label, ['items', 'readonly (MenuItem | MenuGroup)[]', 'Required']],
  Popover: [
    label,
    ['children', 'JSX.Element | ((close: () => void) => JSX.Element)', 'Required'],
    ['trigger', 'JSX.Element', 'label'],
    ['tone', tone, "'secondary'"],
    disabled,
  ],
  Tooltip: [
    ['text', 'string', 'Required'],
    ['children', '(descriptionId: string) => JSX.Element', 'Required'],
  ],
  Accordion: [['summary', 'string', 'Required'], name, ['open', 'boolean', 'false']],
  Tabs: [
    label,
    ['items', 'readonly TabItem[]', 'Required'],
    ['variant', "'line' | 'compact'", "'line'"],
    ['value', 'string', 'First enabled item'],
    ['onValueChange', '(value: string) => void'],
    ['lazy', 'boolean', 'false'],
  ],
} as const satisfies { [K in ComponentName]: readonly Row<K>[] }
