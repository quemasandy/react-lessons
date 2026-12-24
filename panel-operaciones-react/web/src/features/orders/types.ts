// Estados posibles de un pedido; una unión de textos evita errores de escritura.
export type OrderStatus = 'pendiente' | 'preparando' | 'enviado' | 'entregado' | 'cancelado'

// Forma de un pedido tal como lo usa la pantalla; luego la API de NestJS devolverá esta misma forma.
export type Order = {
  // Identificador legible del pedido, por ejemplo «PED-1001».
  id: string
  // Nombre del cliente que hizo el pedido.
  customer: string
  // Estado actual del pedido.
  status: OrderStatus
  // Importe total en dólares, como número para poder sumarlo u ordenarlo.
  total: number
  // Fecha y hora de creación en formato ISO 8601, igual que la enviaría un servidor en JSON.
  createdAt: string
// Cierre del tipo Order.
}
