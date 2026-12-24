// Clase que guarda la caché de datos del servidor para toda la aplicación.
import { QueryClient } from '@tanstack/react-query'

// Una sola instancia compartida; se crea fuera de los componentes para que no se reinicie al renderizar.
export const queryClient = new QueryClient({
  // Valores por defecto para todas las consultas.
  defaultOptions: {
    // Opciones de lectura (useQuery).
    queries: {
      // Durante 10 s los datos se consideran frescos y no se vuelven a pedir al montar o al enfocar la ventana.
      staleTime: 10_000,
      // Si la petición falla, la reintenta una vez antes de mostrar el error.
      retry: 1,
    // Cierre de queries.
    },
  // Cierre de defaultOptions.
  },
// Cierre de la configuración.
})
