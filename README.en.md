# Emspace · 分寸

A design system for Solid 2 with 36 components, typography tools and live themes. Try the same interface with different typefaces, spacing and colors. Compare a journal, an audio player, a dashboard, a shop and a project workspace.

[Live studio](https://ieuforu.github.io/emspace/) · [npm](https://www.npmjs.com/package/emspace) · [中文文档](README.md) · [Release notes](CHANGELOG.md) · [MIT](LICENSE)

![Emspace on desktop](docs/previews/overview.png)

## Run the studio

With Node.js 26 and pnpm 12.31.0 installed, run the following commands.

```sh
git clone https://github.com/ieuforu/emspace.git
cd emspace
pnpm install --frozen-lockfile
pnpm dev
```

Open [the studio](http://127.0.0.1:3000/). Press ⌘K or Ctrl+K to search. Try these three starting points.

- [DatePicker](http://127.0.0.1:3000/ui?component=DatePicker) lets you change properties and copy the resulting JSX.
- [Typography](http://127.0.0.1:3000/typography) lets you test your own text, mixed scripts and columns of numbers.
- [Metrics](http://127.0.0.1:3000/examples?example=metrics) lets you compare themes and download a working example with source files.

## Use the alpha in a Solid 2 app

Install the published preview with `npm install emspace@alpha`.

To test local changes, run `pnpm pack:ui` at the repository root. Copy `dist/emspace-0.1.0-alpha.1.tgz` into your app and run `pnpm add ./emspace-0.1.0-alpha.1.tgz` there. The app must provide `solid-js` and `@solidjs/web` version 2. The package ships TypeScript declarations, ESM browser and server entries, and prebuilt CSS. Keep your existing Solid Vite setup.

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
