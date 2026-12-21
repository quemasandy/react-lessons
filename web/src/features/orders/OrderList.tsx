import type { ReactNode } from 'react'
import { usd } from '../product/model'
import type { Order } from './model'
export function OrderList({
  orders,
  action,
}: {
  orders: Order[]
  action?: (order: Order) => ReactNode
}) {
  if (!orders.length) return <p>No orders yet.</p>
  return (
    <div className="order-list">
      {orders.map((order) => (
        <article key={order.id}>
          <div className="row flex-wrap gap-3">
            <strong>{order.id}</strong>
            <span>{new Date(order.date).toLocaleDateString('en-US')}</span>
            <b>{usd(order.total)}</b>
            {action?.(order) ?? <span className="badge">{order.status}</span>}
          </div>
          <details>
            <summary>
              {order.contact.name} · {order.items.length} item types · Details
            </summary>
            <p>
              {order.contact.email} · {order.shipping} shipping
            </p>
            <p>{Object.values(order.address).filter(Boolean).join(', ')}</p>
            {order.items.map((item, index) => (
              <div key={index} className="row">
                <span>
                  {item.quantity} × {item.name} · {item.size} · {item.grind}
                </span>
                {usd(item.amount)}
              </div>
            ))}
            <p>
              Shipping {usd(order.delivery)} · Discount {usd(order.discount)}
            </p>
          </details>
        </article>
      ))}
    </div>
  )
}
