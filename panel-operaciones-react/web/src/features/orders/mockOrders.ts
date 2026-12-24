// Importa solo los tipos; `import type` desaparece al compilar y no añade código.
import type { Order, OrderStatus } from './types'

// Clientes inventados para la demostración; no corresponden a personas ni empresas reales.
const FAKE_CUSTOMERS = [
  // Primer cliente ficticio.
  'Tienda Demo Norte',
  // Segundo cliente ficticio.
  'Café de Prueba',
  // Tercer cliente ficticio.
  'Ferretería Ejemplo',
  // Cuarto cliente ficticio.
  'Librería Ficticia',
  // Quinto cliente ficticio.
  'Panadería Simulada',
  // Sexto cliente ficticio.
  'Farmacia de Muestra',
// Cierre de la lista; `as const` la vuelve de solo lectura.
] as const

// Lista de estados para repartirlos entre los pedidos de ejemplo.
const STATUSES: OrderStatus[] = ['pendiente', 'preparando', 'enviado', 'entregado', 'cancelado']

// Crea una lista de pedidos falsos y siempre igual, para que la pantalla sea predecible.
export function createMockOrders(count = 12): Order[] {
  // Toma la hora actual como referencia para calcular las horas de los pedidos.
  const now = Date.now()
  // Construye un arreglo de `count` posiciones y transforma cada índice en un pedido.
  return Array.from({ length: count }, (_, index) => ({
    // Numera los pedidos desde 1001.
    id: `PED-${1001 + index}`,
    // Recorre los clientes en orden con el resto de la división.
    customer: FAKE_CUSTOMERS[index % FAKE_CUSTOMERS.length],
    // Recorre los estados en orden de la misma manera.
    status: STATUSES[index % STATUSES.length],
    // Genera un total entre 10 y 99 dólares, redondeado a centavos.
    total: Math.round((10 + ((index * 37) % 90) + 0.5) * 100) / 100,
    // Cada pedido es 7 minutos más antiguo que el anterior.
    createdAt: new Date(now - index * 7 * 60_000).toISOString(),
  // Cierre del objeto y de la función de transformación.
  }))
// Cierre de createMockOrders.
}
