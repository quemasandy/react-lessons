// Configuración de Vite (servidor de desarrollo y build) y de Vitest (pruebas).

// Plugin de React: JSX y recarga rápida.
import react from '@vitejs/plugin-react';
// defineConfig de Vitest incluye las opciones de Vite y la clave `test`.
import { defineConfig } from 'vitest/config';

// Exportamos la configuración.
export default defineConfig({
  // Plugins de Vite.
  plugins: [react()],
  // Puerto fijo para que coincida con CORS_ORIGIN de la API.
  server: { port: 5173 },
  // Opciones de las pruebas.
  test: {
    // Simula el DOM del navegador.
    environment: 'jsdom',
    // Archivo que corre antes de cada prueba (matchers de Testing Library).
    setupFiles: ['./src/test/setup.ts'],
    // Dónde buscar pruebas.
    include: ['src/**/*.test.{ts,tsx}'],
  }, // Cierra el bloque.
}); // Cierra el bloque.
