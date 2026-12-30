export const catalog = [
  {
    name: 'Button',
    group: 'Actions',
    description: 'Trigger an action with a clear label and a choice of emphasis.',
  },
  {
    name: 'ButtonLink',
    group: 'Actions',
    description: 'Navigate with a link that looks and feels like a button.',
  },
  {
    name: 'TextLink',
    group: 'Actions',
    description: 'Link to another page without breaking the flow of a sentence.',
  },
  {
    name: 'IconButton',
    group: 'Actions',
    description: 'Keep a familiar action within reach when space is tight.',
  },

  {
    name: 'Input',
    group: 'Inputs',
    description: 'Collect a single line of text with a keyboard suited to the value.',
  },
  { name: 'Textarea', group: 'Inputs', description: 'Give longer answers room to wrap and grow.' },
  {
    name: 'Checkbox',
    group: 'Inputs',
    description: 'Let people opt in or select several independent options.',
  },
  {
    name: 'Radio',
    group: 'Inputs',
    description: 'Choose one option from a short list of visible alternatives.',
  },
  {
    name: 'SegmentedControl',
    group: 'Inputs',
    description: 'Switch between a few mutually exclusive settings in place.',
  },
  {
    name: 'Switch',
    group: 'Inputs',
    description: 'Turn a setting on or off with immediate effect.',
  },
  {
    name: 'Select',
    group: 'Inputs',
    description: 'Choose a single value using the platform’s native picker.',
  },
  {
    name: 'Combobox',
    group: 'Inputs',
    description: 'Search a list by typing, then commit a matching option.',
  },
  {
    name: 'MultiSelect',
    group: 'Inputs',
    description: 'Search options and keep multiple selections as removable tags.',
  },
  {
    name: 'TagInput',
    group: 'Inputs',
    description: 'Type or paste a list of custom labels and remove them individually.',
  },
  {
    name: 'DatePicker',
    group: 'Inputs',
    description: 'Choose a calendar day within optional date limits.',
  },
  {
    name: 'DateRangePicker',
    group: 'Inputs',
    description: 'Select a start and end date or choose a preset period.',
  },
  {
    name: 'Slider',
    group: 'Inputs',
    description: 'Adjust a numeric value along a range and see the result as you drag.',
  },
  {
    name: 'Field',
    group: 'Inputs',
    description: 'Connect a control to its label, instructions and validation message.',
  },
  {
    name: 'Label',
    group: 'Inputs',
    description: 'Name a form control and make its caption a second way to focus it.',
  },

  {
    name: 'Avatar',
    group: 'Display',
    description: 'Show a photo, initials, an icon or a count of additional people.',
  },
  {
    name: 'Badge',
    group: 'Display',
    description: 'Mark a status or category alongside the content it describes.',
  },
  {
    name: 'Card',
    group: 'Display',
    description: 'Group related content on an inset or raised surface.',
  },
  {
    name: 'CodeBlock',
    group: 'Display',
    description: 'Show a code snippet with syntax highlighting and a copy action.',
  },
  {
    name: 'Icon',
    group: 'Display',
    description: 'Add a familiar symbol that shares the surrounding text color.',
  },
  {
    name: 'Separator',
    group: 'Display',
    description: 'Mark a boundary between adjacent groups of content.',
  },
  {
    name: 'Resizable',
    group: 'Display',
    description: 'Resize two panes by dragging the divider or using the keyboard.',
  },
  {
    name: 'Table',
    group: 'Display',
    description: 'Compare structured data and sort rows by selected columns.',
  },
  {
    name: 'Text',
    group: 'Display',
    description: 'Set the size, emphasis and tone of a short passage.',
  },

  {
    name: 'Alert',
    group: 'Feedback',
    description: 'Explain an important change near the place it affects.',
  },
  {
    name: 'EmptyMessage',
    group: 'Feedback',
    description: 'Explain why a view is empty and offer a useful next step.',
  },
  {
    name: 'Progress',
    group: 'Feedback',
    description: 'Show how much of a measurable task is complete.',
  },
  {
    name: 'Skeleton',
    group: 'Feedback',
    description: 'Reserve space for content while its data loads.',
  },
  {
    name: 'Spinner',
    group: 'Feedback',
    description: 'Indicate that work is underway when its duration is unknown.',
  },
  {
    name: 'Toast',
    group: 'Feedback',
    description: 'Confirm an action briefly without interrupting the current task.',
  },

  {
    name: 'Command',
    group: 'Overlays',
    description: 'Find and run an action from a searchable command palette.',
  },
  {
    name: 'ContextMenu',
    group: 'Overlays',
    description: 'Open actions for a specific item with a right-click, long press or keyboard.',
  },
  {
    name: 'Dialog',
    group: 'Overlays',
    description: 'Pause a task for a focused decision in a modal window.',
  },
  {
    name: 'Drawer',
    group: 'Overlays',
    description: 'Bring a detail view or a short form in from the edge of the screen.',
  },
  {
    name: 'Menu',
    group: 'Overlays',
    description: 'Offer a list of actions, with optional groups and submenus.',
  },
  {
    name: 'Popover',
    group: 'Overlays',
    description: 'Keep small contextual controls next to their trigger.',
  },
  {
    name: 'Tooltip',
    group: 'Overlays',
    description: 'Reveal a short hint when a control receives hover or keyboard focus.',
  },

  {
    name: 'Accordion',
    group: 'Navigation',
    description: 'Let people expand details one section at a time or side by side.',
  },
  {
    name: 'Tabs',
    group: 'Navigation',
    description: 'Switch between related views while keeping each view’s state.',
  },
] as const

export type ComponentName = (typeof catalog)[number]['name']
