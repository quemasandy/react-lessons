// Rol: configuración de Vite (dev server + build) para el frontend.
// Capa: tooling del frontend.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // El navegador solo habla con :5173 y Vite reenvía /api a Nest. Mismo origen = sin CORS,
    // y en la rama 06 las cookies funcionarán sin configuración extra.
    proxy: { '/api': 'http://localhost:3000' },
  },
})
