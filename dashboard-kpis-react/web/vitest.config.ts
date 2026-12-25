// Plugin de React para que Vitest entienda JSX igual que Vite.
import react from '@vitejs/plugin-react'
// Configuración tipada de Vitest.
import { defineConfig } from 'vitest/config'

// Configuración de las pruebas: https://vitest.dev/config/
export default defineConfig({
  // Mismo soporte de React que la aplicación.
  plugins: [react()],
  // Opciones de Vitest.
  test: {
    // jsdom imita un navegador (document, window) dentro de Node.
    environment: 'jsdom',
    // Archivo que corre antes de cada archivo de pruebas.
    setupFiles: ['./src/test/setup.ts'],
    // Solo archivos que terminan en .test.ts o .test.tsx.
    include: ['src/**/*.test.{ts,tsx}'],
  // Cierre de test.
  },
// Cierre de la configuración.
})
