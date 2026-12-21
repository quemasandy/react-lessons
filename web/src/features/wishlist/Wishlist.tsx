import { useQuery } from '@tanstack/react-query'
import { productsQuery } from '@/lib/api'
import { Empty, Issue, Skeletons } from '@/components/ui/feedback'
import { Coffees } from '../catalog/CoffeeCard'
import { useFavorites } from './store'

export default function Wishlist() {
  const ids = useFavorites((state) => state.ids)
  const toggle = useFavorites((state) => state.toggle)
  const query = useQuery(productsQuery)
  const saved = query.data?.filter((p) => ids.includes(p.id))
  const removed = ids.filter((id) => !query.data?.some((p) => p.id === id))
  return (
    <section className="wrap page">
      <h1>Wishlist</h1>
      {query.isPending ? (
        <Skeletons />
      ) : query.isError ? (
        <Issue error={query.error} retry={query.refetch} />
      ) : (
        <>
          {removed.length > 0 && (
            <button className="text-link mb-6" onClick={() => removed.forEach(toggle)}>
              Remove {removed.length} unavailable coffees
            </button>
          )}
          {saved?.length ? <Coffees products={saved} /> : <Empty title="Your wishlist is empty" />}
        </>
      )}
    </section>
  )
}
