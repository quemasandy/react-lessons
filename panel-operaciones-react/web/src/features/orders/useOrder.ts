// Hook de lectura y acceso a la caché.
import { useQuery, useQueryClient } from '@tanstack/react-query'
// Función que pide un pedido.
import { fetchOrder } from './ordersApi'
// Claves de caché.
import { ordersKeys } from './ordersKeys'
// Tipos del pedido y de la página.
import type { Order, Page } from './types'

// Lee un pedido; mientras llega, muestra la copia que ya está en alguna lista de la caché.
export function useOrder(id: string) {
  // Cliente de la caché, el mismo que creó main.tsx.
  const queryClient = useQueryClient()
  // Consulta del detalle.
  return useQuery({
    // Clave del detalle de este pedido.
    queryKey: ordersKeys.detail(id),
    // Pide el pedido a la API.
    queryFn: ({ signal }) => fetchOrder(id, signal),
    // Datos provisionales: busca el pedido en las listas guardadas para no mostrar «Cargando…».
    placeholderData: () =>
      // Recorre todas las listas en caché.
      queryClient
        // Pares [clave, datos] de cada lista.
        .getQueriesData<Page<Order>>({ queryKey: ordersKeys.lists() })
        // Saca los pedidos de cada página.
        .flatMap(([, page]) => page?.items ?? [])
        // Busca el que coincide con el id.
        .find((order) => order.id === id),
  // Cierre de las opciones.
  })
// Cierre de useOrder.
}
