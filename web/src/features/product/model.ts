import { z } from 'zod'

export const regions = ['Loja', 'Pichincha', 'Manabí', 'Galápagos', 'Zamora Chinchipe'] as const
export const roasts = ['Light', 'Medium', 'Dark'] as const
export const bags = ['olive', 'clay', 'linen', 'blue', 'berry', 'gold', 'walnut', 'sage'] as const
export const sizes = ['250 g', '500 g', '1 kg'] as const
export const grinds = ['Whole bean', 'Espresso', 'Pour over', 'French press'] as const

const label = z.string().trim().min(2).max(80)
export const productSchema = z.object({
  id: z.string().min(1),
  name: label,
  region: z.enum(regions),
  farm: label,
  altitude: z.number().int().min(50).max(3000),
  variety: label,
  process: label,
  roast: z.enum(roasts),
  notes: z.array(label).min(1).max(6),
  bag: z.enum(bags),
  price: z.number().int().min(100).max(50000),
  stock: z.number().int().min(0).max(10000),
})
export type Product = z.infer<typeof productSchema>
export type Size = (typeof sizes)[number]
export type Grind = (typeof grinds)[number]

export const originPhoto: Record<Product['region'], string> = {
  Loja: 'loja',
  Pichincha: 'pichincha',
  Galápagos: 'galapagos',
  Manabí: 'harvest',
  'Zamora Chinchipe': 'farmer',
}
export const photo = (name: string) => `/images/${name}.webp`
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const usd = (cents: number) => currency.format(cents / 100)

// Una unidad de inventario equivale a 250 g. Las presentaciones comparten el mismo lote.
export const units: Record<Size, number> = { '250 g': 1, '500 g': 2, '1 kg': 4 }
export function priceFor(product: Product, size: Size) {
  return Math.round(product.price * units[size] * (size === '1 kg' ? 0.9 : 1))
}
