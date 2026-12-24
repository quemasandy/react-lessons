// Importa los tipos del pedido, de la consulta y de la página.
import type { Order, OrdersQuery, Page } from './types'

// Este módulo es la única puerta a los datos de pedidos: los componentes llaman a estas funciones
// y no saben si los datos vienen de NestJS, de un mock o de otro servidor.

// Ruta base de la API; el proxy de Vite (vite.config.ts) la reenvía a NestJS en el puerto 3000.
const API_URL = '/api'

// Convierte los parámetros de la pantalla en una cadena de consulta, omitiendo los vacíos.
function toSearchParams(query: OrdersQuery): URLSearchParams {
  // Objeto que arma `?a=1&b=2` y codifica tildes y espacios.
  const params = new URLSearchParams()
  // Recorre cada par clave-valor de la consulta.
  for (const [key, value] of Object.entries(query)) {
    // Solo añade valores con contenido.
    if (value !== undefined && value !== '') params.set(key, String(value))
  // Cierre del for.
  }
  // Devuelve los parámetros listos.
  return params
// Cierre de toSearchParams.
}

// Pide una página de pedidos con filtros y orden a la API de NestJS.
// `signal` lo pasa TanStack Query para cancelar la petición si ya no hace falta.
export async function fetchOrders(query: OrdersQuery, signal?: AbortSignal): Promise<Page<Order>> {
  // `fetch` devuelve la respuesta en cuanto llegan las cabeceras.
  const response = await fetch(`${API_URL}/orders?${toSearchParams(query)}`, { signal })
  // `fetch` no lanza error con un 404 o un 500; hay que revisar `ok` a mano.
  if (!response.ok) {
    // Convertimos la respuesta fallida en un error para que la pantalla muestre su estado de error.
    throw new Error(`La API respondió ${response.status} ${response.statusText}`)
  // Cierre del if.
  }
  // Lee el cuerpo como JSON; el tipo es una promesa nuestra, TypeScript no lo comprueba en ejecución.
  return (await response.json()) as Page<Order>
// Cierre de fetchOrders.
}
