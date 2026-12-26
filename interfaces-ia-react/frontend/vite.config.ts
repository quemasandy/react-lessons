/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, todo lo que empieza con /api se reenvía al backend de NestJS.
    // Así el navegador habla con un solo origen y no hace falta configurar CORS.
    proxy: {
      '/api': 'http://127.0.0.1:3000',
    },
  },
  test: {
    // Simula un navegador para probar los componentes.
    environment: 'jsdom',
    // describe, it y expect disponibles sin importarlos.
    globals: true,
    // Prepara las pruebas: matchers de jest-dom y limpieza entre pruebas.
    setupFiles: ['./src/test/setup.ts'],
  },
})
