// Importa la lista de estados y el tipo del pedido.
import { ORDER_STATUSES, type Order } from './order.js';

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
] as const;

// Crea pedidos de ejemplo deterministas: siempre los mismos para la misma hora de referencia.
export function createSeedOrders(count = 40, now = Date.now()): Order[] {
  // Transforma cada índice en un pedido.
  return Array.from({ length: count }, (_, index) => ({
    // Numera los pedidos desde 1001.
    id: `PED-${1001 + index}`,
    // Recorre los clientes en orden.
    customer: FAKE_CUSTOMERS[index % FAKE_CUSTOMERS.length],
    // Recorre los estados en orden.
    status: ORDER_STATUSES[index % ORDER_STATUSES.length],
    // Total entre 10 y 99 dólares, redondeado a centavos.
    total: Math.round((10 + ((index * 37) % 90) + 0.5) * 100) / 100,
    // Cada pedido es 7 minutos más antiguo que el anterior.
    createdAt: new Date(now - index * 7 * 60_000).toISOString(),
  // Cierre del objeto y de la transformación.
  }));
// Cierre de createSeedOrders.
}
