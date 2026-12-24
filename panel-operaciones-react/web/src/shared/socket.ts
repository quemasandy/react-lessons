// Cliente de Socket.IO y su tipo.
import { io, type Socket } from 'socket.io-client'
// Tipo del pedido que viaja en los eventos.
import type { Order } from '../features/orders/types'

// Eventos que el servidor envía al navegador, con el tipo de su contenido.
export type ServerToClientEvents = {
  // Se creó un pedido.
  'order.created': (order: Order) => void
  // Cambió un pedido.
  'order.updated': (order: Order) => void
// Cierre del tipo.
}

// Una sola conexión para toda la aplicación, al mismo origen de la página; el proxy de Vite la lleva a NestJS.
// `autoConnect: false` deja que el hook decida cuándo conectar y desconectar.
export const socket: Socket<ServerToClientEvents> = io({ autoConnect: false })
