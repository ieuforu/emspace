# Emspace · 分寸

A design system for Solid 2 with 43 components, typography tools and live themes. Try the same interface with different typefaces, spacing and colors. Compare a journal, an audio player, a dashboard, a shop and a project workspace.

[Live studio](https://ieuforu.github.io/emspace/) · [npm](https://www.npmjs.com/package/emspace/v/0.1.0-alpha.2) · [中文文档](README.md) · [Release notes](CHANGELOG.md) · [MIT](LICENSE)

![Emspace on desktop](docs/previews/overview.png)

## Build with an agent

The [Emspace skill](skills/emspace/SKILL.md) guides component choices, theming, composition and interaction checks. This repository exposes it at `.agents/skills/emspace`. Try “Use $emspace to build a searchable permissions editor for keyboard and mobile users.”

To use the skill in another Solid 2 app, download the ZIP from [Agents](https://ieuforu.github.io/emspace/agents/). Extract `emspace-skill.zip` into the app’s `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. Install the version of `emspace` listed in the archive’s `emspace/references/catalog.md` so the offline TSX examples match your library.

The live studio and skill come from the Git tag for the published npm alpha. For local development, install workspace dependencies and run `pnpm build:skill` to generate `dist/emspace-skill.zip` from the same checkout as your [local package](#use-the-alpha-in-a-solid-2-app).

## Run the studio

With Node.js 26 and pnpm 12.31.0 installed, run the following commands.

```sh
git clone https://github.com/ieuforu/emspace.git
cd emspace
pnpm install --frozen-lockfile
pnpm dev
```

Open [the studio](http://127.0.0.1:3000/). Press ⌘K or Ctrl+K to search. Try these starting points.

- [DatePicker](http://127.0.0.1:3000/ui?component=DatePicker) lets you change properties and copy the resulting JSX.
- [Typography](http://127.0.0.1:3000/typography) lets you test your own text, mixed scripts and columns of numbers.
- [Craft](http://127.0.0.1:3000/craft) lets you tune nested corners, center a play icon by eye, align badge text, inspect toolbar hit areas, compare tooltip timing and slow down menu transitions and switch reversals.
- [Metrics](http://127.0.0.1:3000/examples?example=metrics) lets you compare themes and download a working example with source files.

Try [press depth](http://127.0.0.1:3000/craft#cr-press), [loading buttons](http://127.0.0.1:3000/craft#cr-loading), [mixed scripts](http://127.0.0.1:3000/craft#cr-type) and [dragging](http://127.0.0.1:3000/craft#cr-drag) in the same controls used throughout the library. In [Menu direction](http://127.0.0.1:3000/craft#cr-menu), enable Magnify motion and open Projects under each Move to button. Watch which edge the submenu moves away from.

## Use the alpha in a Solid 2 app

Install this release in a project that provides `solid-js` and `@solidjs/web` version 2.

```sh
npm install emspace@0.1.0-alpha.2
```

The `emspace@alpha` tag follows the latest published preview. The package ships TypeScript declarations, ESM browser and server entries, and prebuilt CSS. Keep your existing Solid Vite setup.

To test local changes, run `pnpm pack:ui` at the repository root. Copy `dist/emspace-0.1.0-alpha.2.tgz` into your app and run `pnpm add ./emspace-0.1.0-alpha.2.tgz` there.

```tsx
import 'emspace/styles.css'
import { Button } from 'emspace'

export function PrintAction() {
  return (
    <section data-accent="jade" data-density="compact">
      <Button onClick={() => window.print()}>Print</Button>
    </section>
  )
}
```

For complete apps, see the [Vite](examples/vite-solid) and [SSR](examples/solid-start) examples. Run `pnpm exec playwright install --only-shell chromium` and `pnpm release:check` at the repository root to test both against the packaged alpha and verify the static site. The alpha API may change.

![Five themes compared](docs/previews/themes.png)
