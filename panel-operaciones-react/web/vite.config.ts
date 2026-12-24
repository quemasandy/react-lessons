// Plugin oficial que añade JSX, recarga rápida y React Refresh a Vite.
import react from '@vitejs/plugin-react'
// Función que da tipos y autocompletado a la configuración de Vite.
import { defineConfig } from 'vite'

// Configuración de Vite: https://vite.dev/config/
export default defineConfig({
  // Activa el soporte de React.
  plugins: [react()],
  // Opciones del servidor de desarrollo.
  server: {
    // Reglas de proxy: el navegador habla con Vite y Vite reenvía a NestJS, así no hace falta CORS.
    proxy: {
      // Todo lo que empiece por /api va a la API local.
      '/api': 'http://localhost:3000',
      // Socket.IO usa la ruta /socket.io; `ws: true` permite reenviar también la conexión WebSocket.
      '/socket.io': { target: 'http://localhost:3000', ws: true },
    // Cierre del proxy.
    },
  // Cierre de server.
  },
// Cierre de la configuración.
})
