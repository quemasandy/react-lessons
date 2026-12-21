import { z } from 'zod'
import { grinds, sizes, units, priceFor, type Product } from '../product/model'

export const lineSchema = z.object({
  id: z.string().min(1),
  size: z.enum(sizes),
  grind: z.enum(grinds),
  quantity: z.number().int().min(1).max(10000),
})
export type Line = z.infer<typeof lineSchema>
export const lineKey = (line: Line) => [line.id, line.size, line.grind].join('|')
export type Shipping = 'Standard' | 'Express'

export function remaining(product: Product, lines: Line[]) {
  return (
    product.stock -
    lines.reduce(
      (sum, line) => (line.id === product.id ? sum + line.quantity * units[line.size] : sum),
      0,
    )
  )
}

// Función pura compartida por la vista y la API simulada. Una copia del total en
// Zustand podría quedar obsoleta al cambiar precios, envío, cupón o inventario.
export function quote(
  products: Product[],
  lines: Line[],
  coupon: boolean,
  shipping: Shipping = 'Standard',
) {
  const entries = lines.map((line) => {
    const product = products.find((p) => p.id === line.id)
    const amount = product ? priceFor(product, line.size) * line.quantity : 0
    const available = product ? remaining(product, lines) : -1
    return { line, product, amount, available }
  })
  const subtotal = entries.reduce((sum, entry) => sum + entry.amount, 0)
  const discount = coupon ? Math.round(subtotal * 0.1) : 0
  const delivery = !subtotal ? 0 : shipping === 'Express' ? 1800 : subtotal >= 6000 ? 0 : 800
  const valid = entries.length > 0 && entries.every((entry) => entry.available >= 0)
  return { entries, subtotal, discount, delivery, total: subtotal - discount + delivery, valid }
}
