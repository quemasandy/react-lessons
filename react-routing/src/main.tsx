// StrictMode ayuda a detectar errores comunes durante el desarrollo.
import { StrictMode } from 'react'
// createRoot conecta React con el nodo #root del HTML.
import { createRoot } from 'react-dom/client'
// createBrowserRouter crea un router que lee y escribe la barra de direcciones del navegador.
import { createBrowserRouter } from 'react-router'
// RouterProvider pinta el componente que corresponde a la URL actual (versión para el DOM).
import { RouterProvider } from 'react-router/dom'
// Estilos globales del ejercicio.
import './index.css'
// La tabla de rutas de la app.
import { rutas } from './rutas'

// El router se crea una sola vez, fuera de cualquier componente (no va en el estado de React).
const router = createBrowserRouter(rutas)

// Montamos React y le pasamos el router.
createRoot(document.getElementById('root')!).render(
  // Envuelve la app en modo estricto.
  <StrictMode>
    {/* A partir de aquí, la URL decide qué componente se ve. */}
    <RouterProvider router={router} />
  </StrictMode>,
)
