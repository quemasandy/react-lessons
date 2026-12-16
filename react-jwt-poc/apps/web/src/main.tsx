// Rol: punto de entrada del frontend. Monta <App/> en el DOM.
// Capa: bootstrap de React.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// StrictMode monta los efectos dos veces en desarrollo: por eso puede que veas requests duplicadas en el log.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
