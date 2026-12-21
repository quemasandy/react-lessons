import { expect, it } from 'vitest'
import { coffees } from '@/mocks/seed'
import { catalogQuery } from '@/lib/api'
import { filterProducts, filtersSchema } from './filters'
it('preserves valid parameters when part of a URL is invalid', () => {
  const filters = filtersSchema.parse({
    region: 'Loja',
    roast: 'burnt',
    page: '-5',
    max: '20',
    extra: true,
  })
  expect(filters.region).toBe('Loja')
  expect(filters.page).toBeUndefined()
  expect(filters.roast).toBeUndefined()
  expect(filters.max).toBe(20)
  expect(filters).not.toHaveProperty('extra')
})
it('combines accent insensitive search with region, roast, price and flavor', () => {
  const page = filterProducts(coffees, {
    q: 'manabi',
    region: 'Manabí',
    roast: 'Medium',
    note: 'Orange',
    max: 18,
  })
  expect(page.items.map((p) => p.id)).toEqual(['brisa-del-mar'])
  expect(filterProducts(coffees, { region: 'Manabí', note: 'Jasmine' }).total).toBe(0)
})
it('sorts before paginating, clamps out of bounds pages and leaves the input intact', () => {
  const page = filterProducts(coffees, { sort: 'high', page: 999 })
  expect(page.current).toBe(2)
  expect(page.items.map((p) => p.price)).toEqual([1800, 1600])
  expect(coffees[0].price).toBe(2200)
})
it('reuses the cache for view changes and separates pages', () => {
  const key = catalogQuery({ region: 'Loja' }).queryKey
  expect(catalogQuery({ view: 'list', region: 'Loja' }).queryKey).toEqual(key)
  expect(catalogQuery({ page: 2, region: 'Loja' }).queryKey).not.toEqual(key)
})
