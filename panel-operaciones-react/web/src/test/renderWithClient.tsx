// Caché de TanStack Query y su proveedor.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
// Función de Testing Library que dibuja un componente en jsdom.
import { render } from '@testing-library/react'
// Tipo de cualquier elemento de React.
import type { ReactElement } from 'react'

// Dibuja un componente con una caché nueva para cada prueba, así ninguna prueba ve datos de otra.
export function renderWithClient(ui: ReactElement) {
  // Caché sin reintentos para que los errores aparezcan al momento.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  // Devuelve lo que da render y la caché, por si la prueba quiere mirarla.
  return { queryClient, ...render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>) }
// Cierre de renderWithClient.
}
