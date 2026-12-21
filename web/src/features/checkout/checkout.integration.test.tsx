import { expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRouter,
  createRootRoute,
  createRoute,
  RouterProvider,
} from '@tanstack/react-router'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/setup'
import { useCart } from '../cart/store'
import CheckoutPage from './CheckoutPage'

function openCheckout() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const root = createRootRoute()
  const route = createRoute({ getParentRoute: () => root, path: '/', component: CheckoutPage })
  const router = createRouter({
    routeTree: root.addChildren([route]),
    history: createMemoryHistory(),
    context: { client },
  })
  useCart.getState().add({ id: 'alto-loja', quantity: 1, grind: 'Whole bean', size: '250 g' })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}
it('recovers from an API failure with a visible retry', async () => {
  server.use(
    http.get(
      '*/api/products',
      () => HttpResponse.json({ message: 'Test interruption' }, { status: 503 }),
      { once: true },
    ),
  )
  const user = openCheckout()
  expect(await screen.findByRole('alert')).toHaveTextContent('Test interruption')
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByLabelText('Full name')).toBeVisible()
})
it('shows field issues and keeps valid contact data when moving between steps', async () => {
  const user = openCheckout()
  await user.click(await screen.findByRole('button', { name: 'Continue' }))
  expect(await screen.findByText('Enter a valid email address.')).toBeVisible()
  await user.type(screen.getByLabelText(/Full name/), 'Ada')
  await user.type(screen.getByLabelText(/Email address/), 'ada@example.test')
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  expect(await screen.findByLabelText('Country')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.getByLabelText('Full name')).toHaveValue('Ada')
})
