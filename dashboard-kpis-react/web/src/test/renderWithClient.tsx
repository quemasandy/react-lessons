// Caché de TanStack Query y su proveedor.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
// Función de Testing Library que dibuja un componente en jsdom.
import { render } from '@testing-library/react'
// Tipo de cualquier elemento de React.
import type { ReactElement } from 'react'
// Router en memoria: la dirección vive en una variable, no en la barra del navegador.
import { MemoryRouter } from 'react-router'

// Dibuja un componente con una caché nueva y un router en la dirección indicada, así ninguna prueba ve datos de otra.
export function renderWithClient(ui: ReactElement, { url = '/' }: { url?: string } = {}) {
  // Caché sin reintentos para que los errores aparezcan al momento.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  // Devuelve lo que da render y la caché, por si la prueba quiere mirarla.
  return {
    // Caché de la prueba.
    queryClient,
    // Resultado de render con los dos proveedores alrededor.
    ...render(
      // Router con la dirección inicial.
      <MemoryRouter initialEntries={[url]}>
        {/* Caché de la prueba. */}
        <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
      {/* Cierre del router. */}
      </MemoryRouter>,
    // Cierre de render.
    ),
  // Cierre del objeto.
  }
// Cierre de renderWithClient.
}
