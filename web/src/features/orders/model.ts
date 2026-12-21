import type { Checkout } from '../checkout/schema'
import type { Line } from '../cart/pricing'

export const statuses = ['Processing', 'Shipped', 'Delivered', 'Cancelled'] as const
export type OrderStatus = (typeof statuses)[number]
export interface Order extends Pick<Checkout, 'contact' | 'address' | 'shipping'> {
  id: string
  owner: string | null
  date: string
  status: OrderStatus
  items: (Line & { name: string; amount: number })[]
  subtotal: number
  discount: number
  delivery: number
  total: number
}
