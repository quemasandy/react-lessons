// StrictMode ejecuta dos veces efectos y renderizados en desarrollo para destapar errores.
import { StrictMode } from 'react'
// createRoot conecta React con un elemento del HTML.
import { createRoot } from 'react-dom/client'
// Proveedor que pone la caché de TanStack Query al alcance de todos los componentes.
import { QueryClientProvider } from '@tanstack/react-query'
// Panel de depuración de la caché; solo aparece en desarrollo.
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
// Instancia única de la caché.
import { queryClient } from './shared/queryClient'
// Estilos globales de la aplicación.
import './index.css'
// Componente raíz.
import App from './App.tsx'

// Busca el contenedor `#root` de index.html y dibuja la aplicación dentro.
createRoot(document.getElementById('root')!).render(
  // Activa las comprobaciones extra de desarrollo.
  <StrictMode>
    {/* Todo lo que esté dentro puede usar useQuery y compartir la misma caché. */}
    <QueryClientProvider client={queryClient}>
      {/* Toda la interfaz cuelga de App. */}
      <App />
      {/* Botón flotante para inspeccionar claves, datos y estados de la caché. */}
      <ReactQueryDevtools initialIsOpen={false} />
    {/* Cierre del proveedor. */}
    </QueryClientProvider>
  {/* Cierre de StrictMode. */}
  </StrictMode>,
// Cierre de render.
)
