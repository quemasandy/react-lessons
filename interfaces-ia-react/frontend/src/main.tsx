import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.tsx'
import './index.css'

// Caché de datos del servidor para toda la app (historial, costo, catálogo).
const queryClient = new QueryClient({
  defaultOptions: {
    // Un panel local: no hace falta volver a pedir los datos cada vez que la ventana recupera el foco.
    queries: { refetchOnWindowFocus: false },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* BrowserRouter usa la URL del navegador: /historial, /costo, etc. */}
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
