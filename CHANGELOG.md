# Changelog

## 0.1.0-alpha.2 · Preview

- Seven new components bring the catalog to 43. They are `ButtonLink`, `CodeBlock`, `DateRangePicker`, `EmptyMessage`, `SegmentedControl`, `TagInput` and `TextLink`.
- Themes follow the system by default. Set `data-theme="light"` or `data-theme="dark"` on a container to override it. Existing `data-scheme` values still work.
- `Combobox`, `MultiSelect` and `Command` keep disabled options visible and skip them during keyboard navigation. Clicking a disabled option leaves the selection unchanged.
- The invitation example sends only one invitation when the form is submitted twice in the same call stack.
- The [studio](https://ieuforu.github.io/emspace/) and [downloadable Skill](https://ieuforu.github.io/emspace/agents/) now follow the published npm alpha so their examples match the package.

## 0.1.0-alpha.1 · Preview

- 36 Solid 2 components with keyboard and focus handling, TypeScript declarations, prebuilt CSS and separate browser and server entries.
- Live theme controls, exportable tokens, Chinese and English typography tools, and interactive motion examples.
- Five product examples, four downloadable example projects, and a notes workspace with source files.
- A static studio build with direct links to components and examples. [Try the preview locally](README.en.md#run-the-studio).

This alpha requires Solid 2 and a modern browser with CSS `light-dark()` support. APIs and tokens may change. Browser automation includes simulated touch and accessibility checks. Physical devices and screen readers still need manual testing.
