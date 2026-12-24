// Tipo de los parámetros de la lista.
import type { OrdersQuery } from './types'

// Claves de caché de los pedidos, reunidas en un solo lugar para no escribirlas a mano en cada componente.
// TanStack Query identifica cada dato por su clave: misma clave, mismo dato en caché.
export const ordersKeys = {
  // Raíz de todo lo relacionado con pedidos; invalidarla refresca listas y detalles a la vez.
  all: ['orders'] as const,
  // Prefijo de todas las listas, con cualquier filtro.
  lists: () => [...ordersKeys.all, 'list'] as const,
  // Una lista concreta: cada combinación de filtros, orden y página se guarda por separado.
  list: (query: OrdersQuery) => [...ordersKeys.lists(), query] as const,
  // Prefijo de todos los detalles.
  details: () => [...ordersKeys.all, 'detail'] as const,
  // El detalle de un pedido.
  detail: (id: string) => [...ordersKeys.details(), id] as const,
// Cierre del objeto de claves.
}
