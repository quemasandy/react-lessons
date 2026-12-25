// Rol: configuración de Vitest para tests unitarios (*.spec.ts junto al código).
// Capa: tooling de tests.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.spec.ts'],
  },
});
