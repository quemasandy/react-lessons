// Clase que guarda la caché de datos del servidor para toda la aplicación.
import { QueryClient } from '@tanstack/react-query'

// Una sola instancia compartida; se crea fuera de los componentes para que no se reinicie al renderizar.
export const queryClient = new QueryClient({
  // Valores por defecto para todas las consultas.
  defaultOptions: {
    // Opciones de lectura (useQuery).
    queries: {
      // Los datos del tablero cambian una vez al mes, así que se consideran frescos durante 5 minutos.
      staleTime: 5 * 60_000,
      // Si la petición falla, la reintenta una vez antes de mostrar el error.
      retry: 1,
    // Cierre de queries.
    },
  // Cierre de defaultOptions.
  },
// Cierre de la configuración.
})
