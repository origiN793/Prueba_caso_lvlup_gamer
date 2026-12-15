import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

window.matchMedia = vi.fn().mockImplementation((consulta) => ({
  matches: false,
  media: consulta,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}))

window.scrollTo = vi.fn()