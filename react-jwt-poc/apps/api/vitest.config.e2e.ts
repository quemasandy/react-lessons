// Rol: configuración de Vitest para los tests e2e (HTTP real contra una DB SQLite de test).
// Capa: tooling de tests.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    globalSetup: ['./test/global-setup.ts'],
    // DB separada de dev.db: los tests no pisan tu laboratorio.
    env: { DATABASE_URL: 'file:./test.db' },
    fileParallelism: false,
  },
});
