import { getRouteApi, Link } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, LayoutGrid, List, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Empty, Issue, Skeletons } from '@/components/ui/feedback'
import { catalogQuery } from '@/lib/api'
import { regions, roasts } from '../product/model'
import { Coffees } from './CoffeeCard'
import { filtersSchema, type Filters } from './filters'

const route = getRouteApi('/shop')
export default function Catalog() {
  const filters = route.useSearch()
  const navigate = route.useNavigate()
  const client = useQueryClient()
  const query = useQuery(catalogQuery(filters))
  const { q, region, roast, max, note, sort, view } = filters
  // La selección proviene de la URL. Duplicarla en useState obligaría a sincronizar
  // Atrás, Adelante y las recargas. Solo navegar entre páginas reinicia el scroll.
  function change(patch: Filters, replace = false) {
    void navigate({
      search: { ...filters, page: undefined, ...patch },
      replace,
      resetScroll: patch.page !== undefined && patch.page !== filters.page,
    })
  }
  function select(
    label: string,
    key: keyof Filters,
    value: string | number | undefined,
    options: readonly (string | number)[],
  ) {
    return (
      <select
        aria-label={label}
        value={value ?? ''}
        onChange={(e) => change(filtersSchema.parse({ [key]: e.target.value || undefined }))}
      >
        <option value="">{label}</option>
        {options.map((item) => (
          <option key={item} value={item}>
            {typeof item === 'number' ? `Up to $${item}` : item}
          </option>
        ))}
      </select>
    )
  }
  const result = query.data
  const list = view === 'list'
  const next = { ...filters, page: (result?.current ?? 1) + 1 }
  return (
    <section className="page wrap catalog">
      <div className="eyebrow">Single origin · Ecuador</div>
      <h1>Shop coffee</h1>
      <div className="filters">
        <label className="search-field">
          <Search size={18} />
          <Input
            type="search"
            placeholder="Search coffees"
            aria-label="Search coffees"
            maxLength={100}
            value={q ?? ''}
            onChange={(event) => change({ q: event.target.value || undefined }, true)}
          />
        </label>
        {select('Region', 'region', region, regions)}
        {select('Roast', 'roast', roast, roasts)}
        {select('Price', 'max', max, [18, 20, 25, 30, 40])}
        {select('Flavor note', 'note', note, result?.notes ?? (note ? [note] : []))}
        <Link className="underline" to="/shop" search={{}}>
          Reset
        </Link>
      </div>
      <div className="row results-bar">
        <span aria-live="polite">
          {result
            ? `${result.total} ${result.total === 1 ? 'coffee' : 'coffees'}`
            : query.isError
              ? 'Results unavailable'
              : 'Finding coffees…'}
        </span>
        <div className="flex gap-2 items-center">
          <select
            aria-label="Sort by"
            value={sort ?? ''}
            onChange={(e) => change(filtersSchema.parse({ sort: e.target.value }))}
          >
            <option value="">Featured</option>
            <option value="low">Price low to high</option>
            <option value="high">Price high to low</option>
            <option value="name">Name A–Z</option>
          </select>
          <button
            className="icon"
            aria-label="Grid view"
            aria-pressed={!list}
            onClick={() => change({ view: undefined, page: filters.page })}
          >
            <LayoutGrid />
          </button>
          <button
            className="icon"
            aria-label="List view"
            aria-pressed={list}
            onClick={() => change({ view: 'list', page: filters.page })}
          >
            <List />
          </button>
        </div>
      </div>
      {query.isPending ? (
        <Skeletons count={6} />
      ) : query.isError ? (
        <Issue error={query.error} retry={query.refetch} />
      ) : result?.total ? (
        <>
          <Coffees products={result.items} list={list} />
          {result.pages > 1 && (
            <nav className="pagination" aria-label="Coffee pages">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={result.current === 1}
                onClick={() => change({ page: result.current - 1 })}
              >
                <ArrowLeft />
              </Button>
              <span>
                {result.current} / {result.pages}
              </span>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={result.current >= result.pages}
                onMouseEnter={() => void client.prefetchQuery(catalogQuery(next))}
                onClick={() => change({ page: next.page })}
              >
                <ArrowRight />
              </Button>
            </nav>
          )}
        </>
      ) : (
        <Empty title="No coffees found">
          <p>Try a different origin or flavor.</p>
          <Link to="/shop" search={{}} className="button solid">
            Clear filters
          </Link>
        </Empty>
      )}
    </section>
  )
}
