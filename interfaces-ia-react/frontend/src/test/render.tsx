import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from '../App'

// Monta la app completa en una ruta, con una caché nueva en cada prueba.
// MemoryRouter guarda la URL en memoria: no toca la del navegador de pruebas.
export function renderApp(route = '/') {
  const queryClient = new QueryClient({
    // Sin reintentos: un error del backend simulado se ve de inmediato.
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}
