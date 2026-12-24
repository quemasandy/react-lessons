// Plugin oficial que añade JSX, recarga rápida y React Refresh a Vite.
import react from '@vitejs/plugin-react'
// Función que da tipos y autocompletado a la configuración de Vite.
import { defineConfig } from 'vite'

// Configuración de Vite: https://vite.dev/config/
export default defineConfig({
  // Activa el soporte de React.
  plugins: [react()],
// Cierre de la configuración.
})
