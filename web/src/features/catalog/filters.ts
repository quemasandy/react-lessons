import { z } from 'zod'
import { regions, roasts, type Product } from '../product/model'

// La URL es una frontera no confiable. Cada parámetro inválido se descarta por separado.
// Los opcionales permiten enlaces limpios y hacen explícito el caso sin restricciones.
export const filtersSchema = z.object({
  q: z.string().max(100).optional().catch(undefined),
  region: z.enum(regions).optional().catch(undefined),
  roast: z.enum(roasts).optional().catch(undefined),
  note: z.string().max(80).optional().catch(undefined),
  max: z.coerce.number().positive().max(500).optional().catch(undefined),
  sort: z.enum(['low', 'high', 'name']).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10000).optional().catch(undefined),
  view: z.literal('list').optional().catch(undefined),
})
export type Filters = z.infer<typeof filtersSchema>
export type Page = ReturnType<typeof filterProducts>
const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
export function filterProducts(products: Product[], filters: Filters) {
  const { q, region, roast, note, max, sort, page = 1 } = filters
  const matches = products.filter(
    (p) =>
      (!q ||
        normalize([p.name, p.farm, p.region, p.variety, p.process, ...p.notes].join(' ')).includes(
          normalize(q.trim()),
        )) &&
      (!region || p.region === region) &&
      (!roast || p.roast === roast) &&
      (!note || p.notes.includes(note)) &&
      (!max || p.price <= max * 100),
  )
  if (sort === 'name') matches.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'low' || sort === 'high')
    matches.sort((a, b) => (a.price - b.price) * (sort === 'low' ? 1 : -1))
  const size = 6
  const pages = Math.max(1, Math.ceil(matches.length / size))
  const current = Math.min(page, pages)
  return {
    items: matches.slice((current - 1) * size, current * size),
    total: matches.length,
    current,
    pages,
    notes: [...new Set(products.flatMap((p) => p.notes))].sort(),
  }
}
