import type { ParentProps } from 'solid-js'
import { HydrationScript } from '@solidjs/web'

export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="Emspace is a design system for Solid 2. Explore accessible components, adjust typography and color, and try live examples."
        />
        <link rel="icon" type="image/svg+xml" href="/brand/favicon.svg" />
        <title>Emspace</title>
        <HydrationScript />
        {/* Solid generates the HTML shell, so Vite has no index.html to inject into. */}
        {import.meta.env.DEV && (
          <>
            <link rel="stylesheet" href="/virtual:stylex.css" />
            <script type="module" src="/@id/virtual:stylex:runtime" />
          </>
        )}
      </head>
      <body>{props.children}</body>
    </html>
  )
}
