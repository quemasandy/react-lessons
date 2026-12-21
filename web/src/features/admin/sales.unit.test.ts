import { it, expect } from 'vitest'
import { seed } from '@/mocks/seed'
import { sales } from './sales'

it('excludes cancellations from revenue and sold quantities', () => {
  const [order, other] = seed().orders
  const report = sales([order, { ...other, status: 'Cancelled' }])
  expect(report.revenue).toBe(order.total)
  expect(report.best).toEqual([[order.items[0].name, 1]])
  expect(report.days).toHaveLength(1)
})
