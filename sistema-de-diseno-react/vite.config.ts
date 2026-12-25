// Plugin de React para Vite (JSX y recarga rápida).
import react from '@vitejs/plugin-react'
// Plugin de Tailwind v4 para Vite.
import tailwindcss from '@tailwindcss/vite'
// Ayuda de tipos para la configuración.
import { defineConfig } from 'vite'
// Lee las dependencias para dejarlas fuera del paquete.
import pkg from './package.json' with { type: 'json' }

// Todo lo que la app ya instala (dependencias y peerDependencies) no se copia dentro de la librería.
const externas = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})]

// Configuración de Vite en modo librería.
export default defineConfig({
  // Plugins: React y Tailwind (Storybook reutiliza este archivo).
  plugins: [react(), tailwindcss()],
  // Opciones de compilación.
  build: {
    // Modo librería: el punto de entrada es src/index.ts, no un index.html.
    lib: {
      // Entrada pública.
      entry: 'src/index.ts',
      // Solo módulos ES: es lo que consumen los bundlers modernos y lo que permite tree-shaking.
      formats: ['es'],
    // Cierre de lib.
    },
    // Sin minificar: la app que consume ya minifica y así se lee mejor al depurar.
    minify: false,
    // Mapas de código para depurar.
    sourcemap: true,
    // No vacía dist: ahí también escriben tsc (tipos) y Tailwind (CSS).
    emptyOutDir: false,
    // Opciones de Rolldown, el empaquetador de Vite 8.
    rolldownOptions: {
      // React, Radix y demás quedan como import: un id es externo si coincide o empieza por "paquete/".
      external: (id) => externas.some((dep) => id === dep || id.startsWith(`${dep}/`)) || id.startsWith('react/'),
      // Salida.
      output: {
        // Un archivo por módulo: la app solo carga los componentes que importa.
        preserveModules: true,
        // Quita "src/" de las rutas de salida.
        preserveModulesRoot: 'src',
        // Nombre de cada archivo.
        entryFileNames: '[name].js',
      // Cierre de output.
      },
    // Cierre de rolldownOptions.
    },
  // Cierre de build.
  },
// Cierre de la configuración.
})
