import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { handlers } from '@/mocks/handlers'
import { useCart } from '@/features/cart/store'
import { useFavorites } from '@/features/wishlist/store'

export const server = setupServer(...handlers)
beforeAll(() => {
  vi.stubGlobal('scrollTo', vi.fn())
  server.listen({ onUnhandledFrame: 'error' })
})
afterEach(() => {
  cleanup()
  server.resetHandlers()
  useCart.getState().clear()
  useFavorites.setState({ ids: [] })
  localStorage.clear()
})
afterAll(() => {
  server.close()
  vi.unstubAllGlobals()
})
