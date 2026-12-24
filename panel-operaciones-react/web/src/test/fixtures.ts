// Tipos del pedido y de la página.
import type { Order, Page } from '../features/orders/types'

// Pedidos falsos para las pruebas, con clientes inventados.
export const sampleOrders: Order[] = [
  // Pedido pendiente.
  { id: 'PED-1001', customer: 'Tienda Demo Norte', status: 'pendiente', total: 10.5, createdAt: '2026-01-01T15:00:00.000Z' },
  // Pedido entregado; la API no deja cambiarlo.
  { id: 'PED-1002', customer: 'Café de Prueba', status: 'entregado', total: 47.5, createdAt: '2026-01-01T14:53:00.000Z' },
// Cierre de la lista.
]

// Envuelve pedidos en una página como la que responde la API.
export function pageOf(items: Order[]): Page<Order> {
  // Una sola página con todos los elementos.
  return { items, total: items.length, page: 1, pageSize: 10, pageCount: 1 }
// Cierre de pageOf.
}

// Crea una respuesta HTTP con cuerpo JSON, como la que devuelve fetch.
export function jsonResponse(body: unknown, status = 200): Response {
  // Response es una clase estándar disponible en Node y en el navegador.
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
// Cierre de jsonResponse.
}
