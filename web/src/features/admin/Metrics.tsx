import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Order } from '../orders/model'
import { usd } from '../product/model'

import { sales } from './sales'
export function Metrics({ orders, stock }: { orders: Order[]; stock: number }) {
  const { days, revenue, best } = sales(orders)
  return (
    <>
      <div className="stats">
        {[
          ['Demo revenue', usd(revenue)],
          ['Orders', orders.length],
          ['250 g units left', stock],
        ].map(([title, value]) => (
          <div key={title} className="panel">
            <small>{title}</small>
            <h3>{value}</h3>
          </div>
        ))}
      </div>
      <div className="charts">
        <div className="panel min-w-0">
          <h3>Daily sales · USD</h3>
          {days.length ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={days}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="date" fontSize={11} stroke="var(--muted)" />
                <YAxis width={42} fontSize={11} stroke="var(--muted)" />
                <Tooltip contentStyle={{ background: 'var(--paper)' }} />
                <Bar dataKey="USD" fill="var(--accent)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p>No sales yet.</p>
          )}
          <small>Last 14 selling days in UTC. Excludes cancelled orders.</small>
        </div>
        <div className="panel">
          <h3>Best sellers</h3>
          {best.length ? (
            best.map(([name, count]) => (
              <p className="row py-2" key={name}>
                {name}
                <b>{count} bags</b>
              </p>
            ))
          ) : (
            <p>No bags sold.</p>
          )}
        </div>
      </div>
    </>
  )
}
