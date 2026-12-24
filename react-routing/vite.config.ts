// Plugin oficial que permite a Vite entender JSX y recargar componentes en caliente.
import react from '@vitejs/plugin-react'
// defineConfig de Vitest acepta la configuración de Vite más la sección `test`.
import { defineConfig } from 'vitest/config'

// Configuración compartida por el servidor de desarrollo, el build y las pruebas.
export default defineConfig({
  // Activa React en Vite.
  plugins: [react()],
  // Opciones de Vitest.
  test: {
    // Simula un navegador (window, document, history) para que el router funcione en las pruebas.
    environment: 'jsdom',
    // Archivo que se ejecuta antes de cada prueba (añade matchers como toBeInTheDocument).
    setupFiles: ['./src/pruebas/setup.ts'],
  },
})
