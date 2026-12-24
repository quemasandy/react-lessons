// Hook de lectura y función que conserva los datos anteriores mientras llegan los nuevos.
import { keepPreviousData, useQuery } from '@tanstack/react-query'
// Función que pide los pedidos a la API.
import { fetchOrders } from './ordersApi'
// Claves de caché de pedidos.
import { ordersKeys } from './ordersKeys'
// Tipo de los parámetros de la lista.
import type { OrdersQuery } from './types'

// Hook propio: pide una página de pedidos según filtros, orden y página.
export function useOrders(query: OrdersQuery) {
  // Devuelve datos, estados de carga y error, y funciones como refetch.
  return useQuery({
    // La consulta forma parte de la clave: si cambia un filtro, cambia la clave y se pide otra lista.
    queryKey: ordersKeys.list(query),
    // TanStack Query entrega un `signal` para cancelar peticiones que ya no interesan.
    queryFn: ({ signal }) => fetchOrders(query, signal),
    // Al cambiar de página o filtro, sigue mostrando la tabla anterior en lugar de volver a «Cargando…».
    placeholderData: keepPreviousData,
  // Cierre de las opciones.
  })
// Cierre de useOrders.
}
