import type { ReactNode } from 'react'
import { usd } from '../product/model'
import { lineKey, type quote } from './pricing'

export function Summary({
  order,
  children,
  items = false,
}: {
  order: ReturnType<typeof quote>
  children?: ReactNode
  items?: boolean
}) {
  return (
    <aside className="panel summary">
      <h2>Order summary</h2>
      {items &&
        order.entries.map(({ line, product, amount }) => (
          <div key={lineKey(line)} className="row">
            <span>
              {line.quantity} × {product?.name ?? 'Unavailable'}
              <small className="block">
                {line.size} · {line.grind}
              </small>
            </span>
            {usd(amount)}
          </div>
        ))}
      <div className="row">
        Subtotal<span>{usd(order.subtotal)}</span>
      </div>
      {order.discount > 0 && (
        <div className="row">
          ZERO10<span>−{usd(order.discount)}</span>
        </div>
      )}
      <div className="row">
        Shipping<span>{order.delivery ? usd(order.delivery) : 'Free'}</span>
      </div>
      <div className="row total">
        Total (USD)<strong>{usd(order.total)}</strong>
      </div>
      {!order.valid && (
        <p role="alert" className="issue">
          Review unavailable items in your bag.
        </p>
      )}
      {children}
      <small>Demo prices and shipping only. No real charges.</small>
    </aside>
  )
}
