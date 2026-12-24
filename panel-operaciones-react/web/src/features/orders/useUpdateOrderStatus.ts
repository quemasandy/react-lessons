// Hook de escritura y acceso a la caché.
import { useMutation, useQueryClient } from '@tanstack/react-query'
// Función que cambia el estado en la API.
import { updateOrderStatus } from './ordersApi'
// Claves de caché.
import { ordersKeys } from './ordersKeys'
// Tipos del pedido, su estado y la página.
import type { Order, OrderStatus, Page } from './types'

// Variables que recibe la mutación.
type Variables = {
  // Pedido a cambiar.
  id: string
  // Estado nuevo.
  status: OrderStatus
// Cierre de Variables.
}

// Cambia el estado de un pedido con actualización optimista: la pantalla cambia antes de que responda el servidor.
export function useUpdateOrderStatus() {
  // Cliente de la caché.
  const queryClient = useQueryClient()

  // Devuelve `mutate`, `isPending`, `error` y más.
  return useMutation({
    // La petición real.
    mutationFn: ({ id, status }: Variables) => updateOrderStatus(id, status),

    // Corre antes de la petición: aplica el cambio en la caché y guarda una foto para deshacerlo.
    onMutate: async ({ id, status }) => {
      // Cancela lecturas en curso para que no sobrescriban el cambio optimista con datos viejos.
      await queryClient.cancelQueries({ queryKey: ordersKeys.all })
      // Foto de todas las listas tal como están ahora.
      const previousLists = queryClient.getQueriesData<Page<Order>>({ queryKey: ordersKeys.lists() })
      // Foto del detalle.
      const previousDetail = queryClient.getQueryData<Order>(ordersKeys.detail(id))
      // Cambia el estado del pedido en cada lista guardada.
      queryClient.setQueriesData<Page<Order>>({ queryKey: ordersKeys.lists() }, (page) =>
        // Si la lista existe, copia la página con el pedido cambiado; nunca se muta el objeto en caché.
        page && { ...page, items: page.items.map((order) => (order.id === id ? { ...order, status } : order)) },
      // Cierre de setQueriesData.
      )
      // Cambia también el detalle, si estaba en caché.
      if (previousDetail) queryClient.setQueryData<Order>(ordersKeys.detail(id), { ...previousDetail, status })
      // Lo que se devuelve aquí llega como `context` a onError.
      return { previousLists, previousDetail }
    // Cierre de onMutate.
    },

    // Si la API rechaza el cambio, deshace la actualización optimista con la foto.
    onError: (_error, { id }, context) => {
      // Restaura cada lista.
      context?.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data))
      // Restaura el detalle.
      if (context?.previousDetail) queryClient.setQueryData(ordersKeys.detail(id), context.previousDetail)
    // Cierre de onError.
    },

    // Pase lo que pase, vuelve a pedir los pedidos para quedar igual que el servidor
    // (por ejemplo, si hay un filtro por estado, el pedido cambiado debe salir de esa lista).
    onSettled: () => queryClient.invalidateQueries({ queryKey: ordersKeys.all }),
  // Cierre de las opciones.
  })
// Cierre de useUpdateOrderStatus.
}
