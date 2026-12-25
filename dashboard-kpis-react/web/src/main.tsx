// StrictMode ejecuta dos veces efectos y renderizados en desarrollo para destapar errores.
import { StrictMode } from 'react'
// createRoot conecta React con un elemento del HTML.
import { createRoot } from 'react-dom/client'
// Proveedor que pone la caché de TanStack Query al alcance de todos los componentes.
import { QueryClientProvider } from '@tanstack/react-query'
// Router con rutas definidas como objetos, componente que lo activa y redirección declarativa.
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
// Instancia única de la caché.
import { queryClient } from './shared/queryClient'
// Estilos globales de la aplicación.
import './index.css'
// Componente raíz.
import App from './App.tsx'

// Rutas: el tablero vive en la raíz y sus filtros van en la cadena de consulta (?periodo=6&mercado=EC).
const router = createBrowserRouter([
  // Única pantalla de la aplicación.
  { path: '/', element: <App /> },
  // Cualquier otra dirección vuelve a la raíz sin dejar rastro en el historial.
  { path: '*', element: <Navigate to="/" replace /> },
// Cierre de las rutas.
])

// Busca el contenedor `#root` de index.html y dibuja la aplicación dentro.
createRoot(document.getElementById('root')!).render(
  // Activa las comprobaciones extra de desarrollo.
  <StrictMode>
    {/* Todo lo que esté dentro puede usar useQuery y compartir la misma caché. */}
    <QueryClientProvider client={queryClient}>
      {/* El router dibuja el componente de la ruta actual. */}
      <RouterProvider router={router} />
    {/* Cierre del proveedor. */}
    </QueryClientProvider>
  {/* Cierre de StrictMode. */}
  </StrictMode>,
// Cierre de render.
)
