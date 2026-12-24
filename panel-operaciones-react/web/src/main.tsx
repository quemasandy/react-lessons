// StrictMode ejecuta dos veces efectos y renderizados en desarrollo para destapar errores.
import { StrictMode } from 'react'
// createRoot conecta React con un elemento del HTML.
import { createRoot } from 'react-dom/client'
// Estilos globales de la aplicación.
import './index.css'
// Componente raíz.
import App from './App.tsx'

// Busca el contenedor `#root` de index.html y dibuja la aplicación dentro.
createRoot(document.getElementById('root')!).render(
  // Activa las comprobaciones extra de desarrollo.
  <StrictMode>
    {/* Toda la interfaz cuelga de App. */}
    <App />
  {/* Cierre de StrictMode. */}
  </StrictMode>,
// Cierre de render.
)
