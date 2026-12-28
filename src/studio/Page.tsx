import { Title } from '@solidjs/meta'
import type { ParentProps } from 'solid-js'
import { Customize, Preview } from './theme'

type PageProps = ParentProps<{ title: string; description: string; category?: string }>
export function Page(props: PageProps) {
  return (
    <main class="ds-doc ds-frame">
      <Title>{props.title + ' · Solid UI'}</Title>
      <div class="ds-bar">
        <div class="ds-heading">
          {props.category ? <div class="ds-kicker">{props.category}</div> : null}
          <h1>{props.title}</h1>
          <p>{props.description}</p>
        </div>
        <Customize />
      </div>
      <Preview>{props.children}</Preview>
    </main>
  )
}
