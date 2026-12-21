import { it, expect } from 'vitest'
import { api } from '@/lib/api'
import { coffees } from './seed'
import { demoAccounts, type User } from '@/features/auth/model'
import type { Product } from '@/features/product/model'
import type { Order } from '@/features/orders/model'
import type { Checkout } from '@/features/checkout/schema'

const email = demoAccounts[0].email
const checkout: Checkout = {
  contact: { name: 'Alex Vega', email },
  address: {
    country: 'Ecuador',
    province: '',
    postal: '170101',
    city: 'Quito',
    street: 'Calle Ficticia',
  },
  lines: [{ id: coffees[0].id, size: '500 g', quantity: 1, grind: 'Espresso' }],
  payment: 'approved',
  shipping: 'Standard',
  coupon: false,
  expectedTotal: 5200,
}
const stock = async () => (await api<Product>('products/alto-loja')).stock
const login = (email: string) => api<User>('session', 'POST', { mode: 'login', email })
it('enforces demo role checks in MSW and keeps sessions distinct', async () => {
  await expect(api('orders')).rejects.toThrow(/role/)
  expect((await login(email)).role).toBe('customer')
  await expect(api('products/alto-loja', 'DELETE')).rejects.toThrow(/role/)
  await api('session', 'DELETE')
  await expect(api('session')).resolves.toBeNull()
  expect((await login(demoAccounts[1].email)).role).toBe('admin')
  await api('products/alto-loja', 'PUT', { ...coffees[0], stock: 3 })
  expect(await stock()).toBe(3)
})
it('does not commit a declined, mispriced or oversold order', async () => {
  for (const changes of [
    { payment: 'declined' },
    { expectedTotal: 1 },
    { lines: [{ ...checkout.lines[0], quantity: 19 }] },
  ]) {
    await expect(api('orders', 'POST', { ...checkout, ...changes })).rejects.toThrow(
      /declined|changed/,
    )
  }
  expect(await stock()).toBe(36)
})
it('saves a snapshot of the purchase independently from later product deletion', async () => {
  await login(email)
  const order = await api<Order>('orders', 'POST', checkout)
  expect(order.total).toBe(5200)
  expect(await stock()).toBe(34)
  await login(demoAccounts[1].email)
  await api('products/alto-loja', 'DELETE')
  await login(email)
  const history = await api<Order[]>('orders')
  expect(history[0].items[0].name).toBe('Alto Loja')
  expect(history.every((o) => o.owner === email)).toBe(true)
})
it('prevents role selection on registration and refuses duplicate emails', async () => {
  const body = { mode: 'register', email: 'test@example.test', name: 'Sample', role: 'admin' }
  expect((await api<User>('session', 'POST', body)).role).toBe('customer')
  await expect(api('session', 'POST', body)).rejects.toThrow(/already/)
})
