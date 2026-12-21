import { describe, expect, it } from 'vitest'
import { coffees } from '@/mocks/seed'
import { priceFor } from '../product/model'
import { lineKey, quote, remaining, type Line } from './pricing'
import { useCart } from './store'

const coffee = coffees[0]
const beans: Line = { id: coffee.id, size: '250 g', grind: 'Whole bean', quantity: 1 }
const espresso: Line = { ...beans, grind: 'Espresso', size: '500 g' }
describe('shopping bag', () => {
  it('merges matching variants but preserves a different grind or size', () => {
    const { add, update } = useCart.getState()
    add(beans)
    add(beans)
    add(espresso)
    add({ ...beans, grind: 'Espresso' })
    const lines = useCart.getState().lines
    expect(lines.map((line) => line.quantity)).toEqual([2, 1, 1])
    update(lineKey(espresso), 0)
    expect(useCart.getState().lines).toHaveLength(2)
    expect(lines).toHaveLength(3)
  })
  it('shares available units across different grinds and sizes', () => {
    const product = { ...coffee, stock: 2 }
    expect(remaining(product, [beans, espresso])).toBe(-1)
    expect(quote([product], [beans, espresso], false).valid).toBe(false)
  })
  it('rejects discontinued products and empty orders', () => {
    expect(quote([], [beans], false).valid).toBe(false)
    expect(quote([coffee], [], false).valid).toBe(false)
  })
  it('derives discounts, express and free shipping in cents', () => {
    expect(quote([coffee], [beans], true)).toMatchObject({
      subtotal: 2200,
      discount: 220,
      delivery: 800,
      total: 2780,
    })
    expect(quote([coffee], [beans, espresso], true)).toMatchObject({
      subtotal: 6600,
      delivery: 0,
      total: 5940,
    })
    expect(quote([coffee], [beans, espresso], true, 'Express').total).toBe(7740)
    expect(priceFor(coffee, '1 kg')).toBe(7920)
  })
})
