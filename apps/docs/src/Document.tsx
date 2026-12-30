import type { ParentProps } from 'solid-js'
import { HydrationScript } from '@solidjs/web'

const description =
  'Emspace is a design system for Solid 2. Explore accessible components, adjust typography and color, and try live examples.'

export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="color-scheme" content="light dark" />
        <script>{`try {
          const scheme = JSON.parse(localStorage.getItem('solid-ui:studio:1') || '{}').scheme
          if (scheme === 'light' || scheme === 'dark') document.documentElement.dataset.theme = scheme
        } catch {}`}</script>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Emspace · A design system for Solid 2" />
        <meta property="og:description" content={description} />
        <meta name="twitter:card" content="summary_large_image" />
        <link
          rel="icon"
          type="image/svg+xml"
          href={import.meta.env.BASE_URL + 'brand/favicon.svg'}
        />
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
