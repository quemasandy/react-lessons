import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ordersQuery, sessionQuery } from '@/lib/api'
import { Issue } from '@/components/ui/feedback'
import { Button } from '@/components/ui/button'
import { OrderList } from '../orders/OrderList'

const route = getRouteApi('/account')
export default function Account() {
  const { user } = route.useRouteContext()
  const query = useQuery(ordersQuery(user))
  const client = useQueryClient()
  const navigate = useNavigate()
  const logout = useMutation({
    mutationFn: () => api('session', 'DELETE'),
    onSuccess: async () => {
      client.setQueryData(sessionQuery.queryKey, null)
      await navigate({ to: '/', replace: true })
      client.removeQueries({ queryKey: ['orders'] })
    },
  })
  return (
    <section className="wrap page profile">
      <div className="eyebrow">My account · {user.role}</div>
      <h1>{user.name}</h1>
      <p>{user.email}</p>
      <div className="flex gap-3 my-6">
        {user.role === 'admin' && (
          <Link to="/admin" className="button solid">
            Dashboard
          </Link>
        )}
        <Button variant="outline" disabled={logout.isPending} onClick={() => logout.mutate()}>
          Sign out
        </Button>
      </div>
      <Issue error={logout.error} />
      <h2>Order history</h2>
      {query.isPending ? (
        <p>Loading orders…</p>
      ) : query.isError ? (
        <Issue error={query.error} retry={query.refetch} />
      ) : (
        <OrderList orders={query.data.filter((o) => o.owner === user.email)} />
      )}
    </section>
  )
}
