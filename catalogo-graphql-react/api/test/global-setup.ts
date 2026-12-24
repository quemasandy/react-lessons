// Preparación global de las pruebas e2e: carga .env.test y aplica las migraciones a la base de pruebas.

// execSync ejecuta un comando y espera a que termine.
import { execSync } from 'node:child_process';
// existsSync comprueba si existe un archivo.
import { existsSync } from 'node:fs';
// dotenv lee archivos .env.
import { config } from 'dotenv';

// Vitest llama a esta función una vez antes de todas las pruebas e2e.
export default function setup(): void {
  // Sin .env.test no sabemos qué base usar, y no queremos tocar la de desarrollo.
  if (!existsSync('.env.test')) {
    // Explicamos cómo arreglarlo.
    throw new Error('Falta api/.env.test. Copia .env.test.example y levanta PostgreSQL con `docker compose up -d`.');
  } // Cierra el bloque.
  // Cargamos DATABASE_URL de pruebas, sobrescribiendo la de .env si la hubiera.
  config({ path: '.env.test', override: true, quiet: true });
  // Protección: la URL debe apuntar a una base cuyo nombre termine en _test.
  if (!/\/\w+_test(\?|$)/.test(process.env.DATABASE_URL ?? '')) {
    // Si no, paramos antes de borrar datos.
    throw new Error('DATABASE_URL de .env.test debe apuntar a una base que termine en _test.');
  } // Cierra el bloque.
  // Aplicamos las migraciones pendientes a la base de pruebas.
  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: process.env });
} // Cierra el bloque.
