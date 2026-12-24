// Importa el generador de datos falsos.
import { createMockOrders } from './mockOrders'
// Importa el tipo del pedido.
import type { Order } from './types'

// Este módulo es la única puerta a los datos de pedidos.
// Hoy responde con datos falsos; en el paso 2 lo cambiaremos por un `fetch` a tu API de NestJS
// y ningún componente tendrá que cambiar, porque todos llaman a `fetchOrders`.

// Retraso artificial en milisegundos para ver el estado de carga.
const FAKE_LATENCY_MS = 800

// Espera `ms` milisegundos; envuelve `setTimeout` en una promesa para poder usar `await`.
function wait(ms: number): Promise<void> {
  // Resuelve la promesa cuando termina el temporizador.
  return new Promise((resolve) => setTimeout(resolve, ms))
// Cierre de wait.
}

// Devuelve los pedidos como lo haría una API real: de forma asíncrona y pudiendo fallar.
export async function fetchOrders(): Promise<Order[]> {
  // Simula el tiempo de red.
  await wait(FAKE_LATENCY_MS)
  // Con `?error` en la dirección del navegador simulamos una caída del servidor.
  if (new URLSearchParams(window.location.search).has('error')) {
    // Lanzar un error equivale a que la promesa se rechace.
    throw new Error('El servidor de pedidos no respondió (error simulado).')
  // Cierre del if.
  }
  // Responde con la lista de pedidos falsos.
  return createMockOrders()
// Cierre de fetchOrders.
}
