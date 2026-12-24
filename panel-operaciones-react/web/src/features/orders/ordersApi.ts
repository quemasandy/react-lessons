// Importa los tipos del pedido, de su estado, de la consulta y de la página.
import type { Order, OrderStatus, OrdersQuery, Page } from './types'

// Este módulo es la única puerta a los datos de pedidos: los componentes llaman a estas funciones
// y no saben si los datos vienen de NestJS, de un mock o de otro servidor.

// Ruta base de la API; el proxy de Vite (vite.config.ts) la reenvía a NestJS en el puerto 3000.
const API_URL = '/api'

// Hace una petición, revisa el código de respuesta y devuelve el JSON con el tipo pedido.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // `fetch` devuelve la respuesta en cuanto llegan las cabeceras.
  const response = await fetch(`${API_URL}${path}`, init)
  // `fetch` no lanza error con un 404 o un 500; hay que revisar `ok` a mano.
  if (!response.ok) {
    // NestJS responde errores como { statusCode, message, error }; intentamos leer `message`.
    const body = (await response.json().catch(() => null)) as { message?: string | string[] } | null
    // `message` puede ser un texto o una lista de textos (errores de validación).
    const detail = Array.isArray(body?.message) ? body.message.join(', ') : body?.message
    // Lanza un error legible para la pantalla.
    throw new Error(detail ?? `La API respondió ${response.status} ${response.statusText}`)
  // Cierre del if.
  }
  // Lee el cuerpo como JSON; el tipo es una promesa nuestra, TypeScript no lo comprueba en ejecución.
  return (await response.json()) as T
// Cierre de request.
}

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

// Pide una página de pedidos con filtros y orden.
// `signal` lo pasa TanStack Query para cancelar la petición si ya no hace falta.
export function fetchOrders(query: OrdersQuery, signal?: AbortSignal): Promise<Page<Order>> {
  // GET /api/orders?…
  return request<Page<Order>>(`/orders?${toSearchParams(query)}`, { signal })
// Cierre de fetchOrders.
}

// Pide un pedido por id.
export function fetchOrder(id: string, signal?: AbortSignal): Promise<Order> {
  // GET /api/orders/:id; `encodeURIComponent` protege la URL de caracteres raros.
  return request<Order>(`/orders/${encodeURIComponent(id)}`, { signal })
// Cierre de fetchOrder.
}

// Cambia el estado de un pedido y devuelve el pedido actualizado.
export function updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  // PATCH /api/orders/:id/status con cuerpo JSON.
  return request<Order>(`/orders/${encodeURIComponent(id)}/status`, {
    // Método HTTP de actualización parcial.
    method: 'PATCH',
    // Avisa al servidor de que el cuerpo es JSON.
    headers: { 'Content-Type': 'application/json' },
    // Convierte el objeto a texto JSON.
    body: JSON.stringify({ status }),
  // Cierre de las opciones.
  })
// Cierre de updateOrderStatus.
}
