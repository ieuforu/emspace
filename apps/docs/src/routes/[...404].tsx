import { Title } from '@solidjs/meta'

export default function NotFound() {
  return (
    <main style={{ 'text-align': 'center', padding: '15vh 1rem' }}>
      <Title>Page not found · Emspace</Title>
      <h1>Page not found</h1>
      <a style={{ color: 'inherit' }} href={import.meta.env.BASE_URL}>
        Back home
      </a>
    </main>
  )
}
