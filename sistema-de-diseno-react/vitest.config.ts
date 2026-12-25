// Plugin de React para transformar JSX en las pruebas.
import react from '@vitejs/plugin-react'
// Configuración de Vitest.
import { defineConfig } from 'vitest/config'

// Pruebas de componentes en un DOM simulado.
export default defineConfig({
  // Solo React: los estilos no hacen falta para probar comportamiento.
  plugins: [react()],
  // Opciones de prueba.
  test: {
    // DOM simulado con jsdom.
    environment: 'jsdom',
    // Preparación común antes de cada archivo.
    setupFiles: ['src/test/setup.ts'],
    // Archivos de prueba.
    include: ['src/**/*.test.{ts,tsx}'],
    // Sin CSS en las pruebas.
    css: false,
  // Cierre de test.
  },
// Cierre de la configuración.
})
