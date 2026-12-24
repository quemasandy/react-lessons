// Lista de estados; la misma que en api/src/orders/order.ts. `as const` la deja de solo lectura.
export const ORDER_STATUSES = ['pendiente', 'preparando', 'enviado', 'entregado', 'cancelado'] as const

// Tipo derivado de la lista: 'pendiente' | 'preparando' | ...
export type OrderStatus = (typeof ORDER_STATUSES)[number]

// Estados finales: la API no deja cambiar un pedido entregado o cancelado.
export const FINAL_STATUSES: readonly OrderStatus[] = ['entregado', 'cancelado']

// Forma de un pedido; es la misma que devuelve la API en api/src/orders/order.ts.
export type Order = {
  // Identificador legible del pedido, por ejemplo «PED-1001».
  id: string
  // Nombre del cliente que hizo el pedido.
  customer: string
  // Estado actual del pedido.
  status: OrderStatus
  // Importe total en dólares, como número para poder sumarlo u ordenarlo.
  total: number
  // Fecha y hora de creación en formato ISO 8601, igual que la envía el servidor en JSON.
  createdAt: string
// Cierre del tipo Order.
}

// Columnas por las que se puede ordenar.
export type OrderSortField = 'createdAt' | 'total' | 'customer'

// Dirección del orden.
export type SortDirection = 'asc' | 'desc'

// Parámetros que la pantalla envía a GET /api/orders.
export type OrdersQuery = {
  // Estado elegido o vacío para todos.
  status?: OrderStatus
  // Texto de búsqueda.
  q?: string
  // Columna de orden.
  sortBy: OrderSortField
  // Dirección del orden.
  sortDir: SortDirection
  // Página actual, desde 1.
  page: number
  // Filas por página.
  pageSize: number
// Cierre de OrdersQuery.
}

// Respuesta paginada de la API.
export type Page<T> = {
  // Elementos de la página.
  items: T[]
  // Total de elementos que cumplen el filtro.
  total: number
  // Página actual.
  page: number
  // Elementos por página.
  pageSize: number
  // Páginas totales.
  pageCount: number
// Cierre de Page.
}
