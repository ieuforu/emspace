// Registers @testing-library/jest-dom's matchers (toHaveTextContent etc.)
// with vitest's expect, including their types.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@solidjs/testing-library'
import { afterEach } from 'vitest'

// Vitest globals are off, so Solid Testing Library cannot register this itself.
// Workers reuse jsdom across files, including portaled listboxes.
afterEach(cleanup)
