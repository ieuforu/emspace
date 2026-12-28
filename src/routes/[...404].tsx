import { Title } from '@solidjs/meta'
import { paths } from '../router'

export default function NotFound() {
  return (
    <main style={{ 'text-align': 'center', padding: '15vh 1rem' }}>
      <Title>Page not found · Solid UI</Title>
      <h1>Page not found</h1>
      <a style={{ color: 'inherit' }} href={paths()}>
        Back home
      </a>
    </main>
  )
}
