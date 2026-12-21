import type { Order } from '../orders/model'
// Una proyección del historial. Al cambiar un estado no hay que recordar
// sincronizar contadores ni gráficos en una segunda mutación.
export function sales(orders: Order[]) {
  const totals = new Map<string, number>()
  const sold = new Map<string, number>()
  let revenue = 0
  for (const order of orders) {
    if (order.status === 'Cancelled') continue
    revenue += order.total
    const day = order.date.slice(0, 10)
    totals.set(day, (totals.get(day) ?? 0) + order.total)
    for (const item of order.items) sold.set(item.name, (sold.get(item.name) ?? 0) + item.quantity)
  }
  return {
    revenue,
    days: [...totals]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, cents]) => ({ date: date.slice(5), USD: cents / 100 })),
    best: [...sold].sort(([, a], [, b]) => b - a).slice(0, 4),
  }
}
