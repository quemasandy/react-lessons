import { queryOptions } from '@tanstack/react-query'
import type { User } from '@/features/auth/model'
import type { Product } from '@/features/product/model'
import type { Filters, Page } from '@/features/catalog/filters'
import type { Order } from '@/features/orders/model'

export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}
export async function api<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(new URL('/api/' + path, window.location.origin), {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
    signal,
  })
  const data = await response.json()
  if (!response.ok)
    throw new ApiError(data.message ?? 'Unable to complete the request.', response.status)
  return data
}
export const productsQuery = queryOptions({
  queryKey: ['products'],
  queryFn: ({ signal }) => api<Product[]>('products', 'GET', undefined, signal),
})
export function productQuery(id: string) {
  return queryOptions({
    queryKey: ['products', id],
    queryFn: ({ signal }) => api<Product>('products/' + id, 'GET', undefined, signal),
  })
}
export function catalogQuery(filters: Filters) {
  // Cambiar la cuadrícula no altera la respuesta HTTP. Excluir esa preferencia de
  // la clave permite reutilizar el resultado sin una petición adicional.
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters))
    if (key !== 'view' && value !== undefined && value !== '') params.set(key, String(value))
  params.sort()
  return queryOptions({
    queryKey: ['catalog', params.toString()],
    queryFn: ({ signal }) => api<Page>('catalog?' + params, 'GET', undefined, signal),
  })
}
export const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: () => api<User | null>('session'),
  staleTime: Infinity,
})
export function ordersQuery(user: User) {
  return queryOptions({
    queryKey: ['orders', user.email],
    queryFn: ({ signal }) => api<Order[]>('orders', 'GET', undefined, signal),
  })
}
