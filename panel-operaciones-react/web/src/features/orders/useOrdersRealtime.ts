// Acceso a la caché de TanStack Query.
import { useQueryClient } from '@tanstack/react-query'
// Hooks de efecto y estado.
import { useEffect, useState } from 'react'
// Conexión de Socket.IO compartida.
import { socket } from '../../shared/socket'
// Claves de caché.
import { ordersKeys } from './ordersKeys'
// Tipos del pedido y de la página.
import type { Order, Page } from './types'

// Tiempo durante el que una fila cambiada se resalta.
const HIGHLIGHT_MS = 3000

// Escucha los eventos de pedidos y mantiene la caché al día sin recargar.
// Devuelve si hay conexión y qué pedidos cambiaron hace poco, para resaltarlos.
export function useOrdersRealtime() {
  // Cliente de la caché.
  const queryClient = useQueryClient()
  // ¿Está abierta la conexión?
  const [connected, setConnected] = useState(socket.connected)
  // Ids de pedidos que acaban de llegar o cambiar.
  const [recentIds, setRecentIds] = useState<string[]>([])

  // Efecto: sincroniza el componente con un sistema externo, la conexión WebSocket.
  useEffect(() => {
    // Temporizadores pendientes, para limpiarlos al desmontar.
    const timers = new Set<ReturnType<typeof setTimeout>>()
    // ¿Ya hubo una conexión antes? Sirve para distinguir la primera de una reconexión.
    let hasConnected = false

    // Marca un pedido como reciente y lo desmarca a los pocos segundos.
    function markRecent(id: string) {
      // Añade el id a la lista.
      setRecentIds((ids) => [...ids, id])
      // Programa su retirada.
      const timer = setTimeout(() => {
        // Quita la primera aparición del id (puede estar repetido si cambió dos veces seguidas).
        setRecentIds((ids) => {
          // Posición de la primera aparición.
          const index = ids.indexOf(id)
          // Copia la lista sin esa posición.
          return ids.filter((_, position) => position !== index)
        // Cierre de la actualización.
        })
        // Olvida el temporizador.
        timers.delete(timer)
      // Cierre del temporizador.
      }, HIGHLIGHT_MS)
      // Lo recuerda para la limpieza.
      timers.add(timer)
    // Cierre de markRecent.
    }

    // Al conectar o reconectar.
    function handleConnect() {
      // Muestra «En vivo».
      setConnected(true)
      // Tras una reconexión pudimos perder eventos: se vuelven a pedir los datos.
      if (hasConnected) queryClient.invalidateQueries({ queryKey: ordersKeys.all })
      // Desde ahora, la siguiente conexión será una reconexión.
      hasConnected = true
    // Cierre de handleConnect.
    }

    // Al perder la conexión; Socket.IO reintenta solo.
    function handleDisconnect() {
      // Muestra «Sin conexión».
      setConnected(false)
    // Cierre de handleDisconnect.
    }

    // Un pedido cambió: se corrige en cada lista guardada y en su detalle, sin pedir nada al servidor.
    function handleUpdated(order: Order) {
      // Recorre todas las listas en caché.
      queryClient.setQueriesData<Page<Order>>({ queryKey: ordersKeys.lists() }, (page) =>
        // Copia la página reemplazando el pedido cambiado.
        page && { ...page, items: page.items.map((item) => (item.id === order.id ? order : item)) },
      // Cierre de setQueriesData.
      )
      // Actualiza el detalle si alguien lo tiene abierto.
      queryClient.setQueryData(ordersKeys.detail(order.id), order)
      // Resalta la fila.
      markRecent(order.id)
    // Cierre de handleUpdated.
    }

    // Llegó un pedido nuevo: su lugar depende de filtros, orden y página, así que las listas se vuelven a pedir.
    function handleCreated(order: Order) {
      // Marca las listas como viejas; las que están en pantalla se piden de nuevo al momento.
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })
      // Resalta la fila cuando aparezca.
      markRecent(order.id)
    // Cierre de handleCreated.
    }

    // Registra los manejadores.
    socket.on('connect', handleConnect)
    // Manejador de desconexión.
    socket.on('disconnect', handleDisconnect)
    // Manejador de pedidos cambiados.
    socket.on('order.updated', handleUpdated)
    // Manejador de pedidos nuevos.
    socket.on('order.created', handleCreated)
    // Abre la conexión.
    socket.connect()

    // Limpieza: deja todo como estaba al desmontar el componente.
    return () => {
      // Quita el manejador de conexión.
      socket.off('connect', handleConnect)
      // Quita el manejador de desconexión.
      socket.off('disconnect', handleDisconnect)
      // Quita el manejador de cambios.
      socket.off('order.updated', handleUpdated)
      // Quita el manejador de altas.
      socket.off('order.created', handleCreated)
      // Cierra la conexión.
      socket.disconnect()
      // Cancela los temporizadores de resaltado.
      timers.forEach(clearTimeout)
    // Cierre de la limpieza.
    }
  // El efecto depende solo del cliente de la caché, que no cambia.
  }, [queryClient])

  // Estado para la interfaz.
  return { connected, recentIds }
// Cierre de useOrdersRealtime.
}
