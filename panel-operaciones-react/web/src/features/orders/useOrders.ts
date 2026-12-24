// Hook de TanStack Query para leer datos del servidor.
import { useQuery } from '@tanstack/react-query'
// Función que pide los pedidos a la API.
import { fetchOrders } from './ordersApi'
// Claves de caché de pedidos.
import { ordersKeys } from './ordersKeys'

// Hook propio: envuelve useQuery para que los componentes pidan «los pedidos» sin repetir la configuración.
export function useOrders() {
  // Devuelve datos, estados de carga y error, y funciones como refetch.
  return useQuery({
    // Clave con la que se guarda la lista en caché.
    queryKey: ordersKeys.list(),
    // Función que trae los datos; TanStack Query la llama cuando hace falta.
    queryFn: fetchOrders,
  // Cierre de las opciones.
  })
// Cierre de useOrders.
}
