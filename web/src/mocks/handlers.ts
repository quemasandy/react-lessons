import { isFailurePending, scheduleFailure, getDelay } from './network'
import { delay, http, HttpResponse } from 'msw'
import { z } from 'zod'
import { authSchema, emailSchema } from '@/features/auth/model'
import { quote, remaining } from '@/features/cart/pricing'
import { filterProducts, filtersSchema } from '@/features/catalog/filters'
import { checkoutSchema } from '@/features/checkout/schema'
import { statuses, type Order } from '@/features/orders/model'
import { productSchema } from '@/features/product/model'
import { seed } from './seed'

const key = 'latitude-demo-v1'
type Database = ReturnType<typeof seed>
function read(): Database {
  const data = localStorage.getItem(key)
  if (data) return JSON.parse(data)
  const db = structuredClone(seed())
  save(db)
  return db
}
function save(db: Database) {
  localStorage.setItem(key, JSON.stringify(db))
}
function session(db: Database) {
  return db.users.find((u) => u.email === db.session) ?? null
}
const error = (message: string, status = 400) => HttpResponse.json({ message }, { status })
const forbidden = () => error('Sign in with the correct demo role.', 403)
const missing = () => error('This record no longer exists.', 404)
const admin = (db: Database) => session(db)?.role === 'admin'

export const handlers = [
  // Un manejador que no responde deja que MSW evalúe el siguiente.
  http.all('*/api/*', async () => {
    await delay(import.meta.env.MODE === 'test' ? 0 : getDelay())
    if (isFailurePending()) {
      scheduleFailure(false)
      return error('Simulated connection problem. Please try again.', 503)
    }
  }),
  http.get('*/api/catalog', ({ request }) => {
    const filters = filtersSchema.parse(Object.fromEntries(new URL(request.url).searchParams))
    return HttpResponse.json(filterProducts(read().products, filters))
  }),
  http.get('*/api/products', () => HttpResponse.json(read().products)),
  http.get('*/api/products/:id', ({ params }) => {
    const product = read().products.find((p) => p.id === params.id)
    return product ? HttpResponse.json(product) : missing()
  }),
  http.put('*/api/products/:id', async ({ request, params }) => {
    const parsed = productSchema.safeParse(await request.json())
    const db = read()
    if (!admin(db)) return forbidden()
    if (!parsed.success || parsed.data.id !== params.id) return error('Check the coffee details.')
    const product = parsed.data
    const index = db.products.findIndex((p) => p.id === product.id)
    if (index === -1) db.products.push(product)
    else db.products[index] = product
    save(db)
    return HttpResponse.json(product)
  }),
  http.delete('*/api/products/:id', ({ params }) => {
    const db = read()
    if (!admin(db)) return forbidden()
    db.products = db.products.filter((p) => p.id !== params.id)
    save(db)
    return HttpResponse.json(true)
  }),
  http.post('*/api/newsletter', async ({ request }) => {
    const parsed = emailSchema.safeParse(await request.json())
    if (!parsed.success) return error('Check the email address.')
    const db = read()
    if (!db.subscribers.includes(parsed.data)) db.subscribers.push(parsed.data)
    save(db)
    return HttpResponse.json(true)
  }),
  http.get('*/api/session', () => HttpResponse.json(session(read()))),
  http.post('*/api/session', async ({ request }) => {
    // Solo simula la identidad. Cualquier visitante puede elegir la cuenta de administrador.
    const credentials = authSchema.safeParse(await request.json())
    if (!credentials.success) return error('Check your email and name.')
    const db = read()
    const data = credentials.data
    const exists = db.users.some((u) => u.email === data.email)
    if (data.mode === 'register') {
      if (exists) return error('This email already has an account. Sign in instead.', 409)
      db.users.push({ name: data.name, email: data.email, role: 'customer' })
    } else if (!exists) return error('Account not found. Register or use a demo account.', 401)
    db.session = data.email
    save(db)
    return HttpResponse.json(session(db))
  }),
  http.delete('*/api/session', () => {
    const db = read()
    db.session = null
    save(db)
    return HttpResponse.json(null)
  }),
  http.get('*/api/orders', () => {
    const db = read()
    const user = session(db)
    if (!user) return forbidden()
    return HttpResponse.json(
      admin(db) ? db.orders : db.orders.filter((o) => o.owner === user.email),
    )
  }),
  http.patch('*/api/orders/:id', async ({ params, request }) => {
    const next = z.enum(statuses).safeParse(await request.json())
    const db = read()
    if (!admin(db)) return forbidden()
    if (!next.success) return error('Unknown status.')
    const order = db.orders.find((o) => o.id === params.id)
    if (!order) return missing()
    order.status = next.data
    save(db)
    return HttpResponse.json(order)
  }),
  http.post('*/api/orders', async ({ request }) => {
    const result = checkoutSchema.safeParse(await request.json())
    if (!result.success) return error('Check the address and shopping bag.')
    const { contact, address, shipping, payment, lines, coupon, expectedTotal } = result.data
    const db = read()
    const { entries, subtotal, discount, delivery, total, valid } = quote(
      db.products,
      lines,
      coupon,
      shipping,
    )
    if (!valid || total !== expectedTotal)
      return error('Availability or prices changed. Review your bag.', 409)
    if (payment === 'declined')
      return error('Demo payment declined. Select “Approve payment” to try again.', 402)
    // Validación y escritura sin await intermedio. El pedido conserva los precios
    // históricos incluso si el administrador elimina el producto más tarde.
    const order: Order = {
      id: 'LZ-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
      owner: db.session,
      contact,
      address,
      shipping,
      date: new Date().toISOString(),
      status: 'Processing',
      items: entries.map(({ line, product, amount }) => ({ ...line, name: product!.name, amount })),
      subtotal,
      discount,
      delivery,
      total,
    }
    db.products = db.products.map((p) => ({ ...p, stock: remaining(p, lines) }))
    db.orders.unshift(order)
    save(db)
    return HttpResponse.json(order, { status: 201 })
  }),
]
