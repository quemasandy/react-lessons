// Plugin oficial que añade JSX, recarga rápida y React Refresh a Vite.
import react from '@vitejs/plugin-react'
// Función que da tipos y autocompletado a la configuración de Vite.
import { defineConfig } from 'vite'

// Configuración de Vite: https://vite.dev/config/
export default defineConfig({
  // Activa el soporte de React.
  plugins: [react()],
  // Opciones de la compilación de producción.
  build: {
    // Recharts y AG Grid son grandes; AG Grid ya va en su propio archivo con React.lazy, así que el aviso se sube a 1,5 MB.
    chunkSizeWarningLimit: 1500,
  // Cierre de build.
  },
// Cierre de la configuración; no hay proxy porque los datos simulados viven en el navegador.
})
