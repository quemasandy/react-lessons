// StrictMode ayuda a detectar errores comunes durante el desarrollo.
import { StrictMode } from 'react'
// createRoot conecta React con el nodo #root del HTML.
import { createRoot } from 'react-dom/client'
// Estilos globales del ejercicio.
import './index.css'

// Paso 0: todavía no hay router; solo comprobamos que React arranca.
createRoot(document.getElementById('root')!).render(
  // Envuelve la app en modo estricto.
  <StrictMode>
    {/* Texto provisional que el paso 1 reemplaza por el router. */}
    <h1>Ejercicio de React Router</h1>
  </StrictMode>,
)
