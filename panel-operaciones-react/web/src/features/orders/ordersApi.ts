// Importa el tipo del pedido.
import type { Order } from './types'

// Este módulo es la única puerta a los datos de pedidos: los componentes llaman a estas funciones
// y no saben si los datos vienen de NestJS, de un mock o de otro servidor.

// Ruta base de la API; el proxy de Vite (vite.config.ts) la reenvía a NestJS en el puerto 3000.
const API_URL = '/api'

// Pide la lista de pedidos a la API de NestJS.
export async function fetchOrders(): Promise<Order[]> {
  // `fetch` devuelve la respuesta en cuanto llegan las cabeceras.
  const response = await fetch(`${API_URL}/orders`)
  // `fetch` no lanza error con un 404 o un 500; hay que revisar `ok` a mano.
  if (!response.ok) {
    // Convertimos la respuesta fallida en un error para que la pantalla muestre su estado de error.
    throw new Error(`La API respondió ${response.status} ${response.statusText}`)
  // Cierre del if.
  }
  // Lee el cuerpo como JSON; el tipo es una promesa nuestra, TypeScript no lo comprueba en ejecución.
  return (await response.json()) as Order[]
// Cierre de fetchOrders.
}
