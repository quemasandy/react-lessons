// Configuración de Vitest para la API: pruebas unitarias (src) y de punta a punta (test).

// defineConfig da autocompletado a la configuración.
import { defineConfig } from 'vitest/config';

// Exportamos la configuración.
export default defineConfig({
  // Opciones de las pruebas.
  test: {
    // Dos proyectos que se eligen con --project.
    projects: [
      { // Abre el objeto.
        // Proyecto de pruebas unitarias: no necesitan base de datos.
        test: {
          // Nombre del proyecto.
          name: 'unit',
          // Archivos *.spec.ts junto al código.
          include: ['src/**/*.spec.ts'],
          // Se ejecutan en Node.js.
          environment: 'node',
        }, // Cierra el bloque.
      }, // Cierra el bloque.
      { // Abre el objeto.
        // Proyecto e2e: levanta la API completa contra una base PostgreSQL de pruebas.
        test: {
          // Nombre del proyecto.
          name: 'e2e',
          // Archivos en test/.
          include: ['test/**/*.e2e-spec.ts'],
          // Se ejecutan en Node.js.
          environment: 'node',
          // Antes de todo: carga .env.test y aplica las migraciones.
          globalSetup: ['test/global-setup.ts'],
          // Un archivo a la vez porque comparten la misma base.
          fileParallelism: false,
          // Arrancar Nest y migrar puede tardar más que el límite por defecto.
          hookTimeout: 60_000,
        }, // Cierra el bloque.
      }, // Cierra el bloque.
    ], // Cierra el bloque.
  }, // Cierra el bloque.
}); // Cierra el bloque.
