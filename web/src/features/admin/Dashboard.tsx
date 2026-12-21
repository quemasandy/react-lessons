import { useState } from 'react'
import { getRouteApi, Link } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api, ordersQuery, productsQuery } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Issue, Skeletons } from '@/components/ui/feedback'
import { Input } from '@/components/ui/input'
import { photo, regions, usd, type Product } from '../product/model'
import { statuses, type OrderStatus, type Order } from '../orders/model'
import { OrderList } from '../orders/OrderList'
import { Metrics } from './Metrics'
import { ProductEditor } from './ProductEditor'

const route = getRouteApi('/admin')
export default function Dashboard() {
  const { user } = route.useRouteContext()
  const client = useQueryClient()
  const orders = ordersQuery(user)
  const history = useQuery(orders)
  const inventory = useQuery(productsQuery)
  const [tab, setTab] = useState<'Inventory' | 'Orders'>('Inventory')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const [editor, setEditor] = useState<{ product?: Product; remove?: boolean } | null>(null)
  const change = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      api<Order>('orders/' + id, 'PATCH', status),
    onMutate: async ({ id, status }) => {
      // Cancelar evita que una lectura anterior pise la escritura optimista.
      // Mientras dura la operación bloqueamos más cambios para que el rollback
      // restaure exactamente la versión que sustituyó esta interacción.
      await client.cancelQueries({ queryKey: orders.queryKey })
      const previous = client.getQueryData(orders.queryKey)
      client.setQueryData(
        orders.queryKey,
        previous?.map((order) => (order.id === id ? { ...order, status } : order)),
      )
      return previous
    },
    onError: (_error, _params, previous) => {
      if (previous) client.setQueryData(orders.queryKey, previous)
    },
    onSettled: () => client.invalidateQueries({ queryKey: orders.queryKey }),
  })
  if (inventory.isError || history.isError)
    return (
      <div className="wrap page">
        <Issue
          error={inventory.error || history.error}
          retry={() => {
            void inventory.refetch()
            void history.refetch()
          }}
        />
      </div>
    )
  if (inventory.isPending || history.isPending)
    return (
      <div className="wrap page">
        <Skeletons />
      </div>
    )
  const matches = (value: string) => value.toLowerCase().includes(search.toLowerCase())
  const products = inventory.data.filter(
    (p) => matches([p.name, p.region, p.farm].join(' ')) && (!filter || p.region === filter),
  )
  const results = history.data.filter(
    (o) =>
      matches([o.id, o.contact.name, o.contact.email].join(' ')) &&
      (!filter || o.status === filter),
  )
  const coffee = tab === 'Inventory'
  return (
    <section className="wrap page dashboard">
      <div className="row">
        <div className="eyebrow">Admin · Demo store</div>
        <Link to="/account" className="underline">
          My account
        </Link>
      </div>
      <h1>Store overview</h1>
      <Metrics orders={history.data} stock={inventory.data.reduce((sum, p) => sum + p.stock, 0)} />
      <div className="row gap-3 flex-wrap">
        <div className="flex gap-2">
          {(['Inventory', 'Orders'] as const).map((name) => (
            <Button
              key={name}
              variant={tab === name ? 'default' : 'outline'}
              onClick={() => {
                setTab(name)
                setSearch('')
                setFilter('')
              }}
            >
              {name}
            </Button>
          ))}
        </div>
        {coffee && (
          <Button onClick={() => setEditor({})}>
            <Plus />
            New coffee
          </Button>
        )}
      </div>
      <div className="filters my-5">
        <Input
          type="search"
          aria-label="Search records"
          placeholder="Search records"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Filter records"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All {coffee ? 'regions' : 'statuses'}</option>
          {(coffee ? regions : statuses).map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </div>
      {coffee ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Coffee</th>
                <th>Region</th>
                <th>Price</th>
                <th>Stock · 250 g</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-4">
                      <img src={photo(p.bag)} alt="" width={50} />
                      {p.name}
                    </div>
                  </td>
                  <td>{p.region}</td>
                  <td>{usd(p.price)}</td>
                  <td>{p.stock}</td>
                  <td>
                    <button
                      className="icon"
                      aria-label={`Edit ${p.name}`}
                      onClick={() => setEditor({ product: p })}
                    >
                      <Pencil />
                    </button>
                    <button
                      className="icon"
                      aria-label={`Delete ${p.name}`}
                      onClick={() => setEditor({ product: p, remove: true })}
                    >
                      <Trash2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!products.length && <p>No coffees found.</p>}
        </div>
      ) : (
        <>
          <Issue error={change.error} />
          <OrderList
            orders={results}
            action={(order) => (
              <select
                aria-label={`Status ${order.id}`}
                disabled={change.isPending}
                value={order.status}
                onChange={(e) =>
                  change.mutate({ id: order.id, status: e.target.value as OrderStatus })
                }
              >
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            )}
          />
        </>
      )}
      {editor && <ProductEditor {...editor} onClose={() => setEditor(null)} />}
    </section>
  )
}
