// Preparación de cada archivo de pruebas.

// Añade matchers como toBeInTheDocument() a expect de Vitest.
import '@testing-library/jest-dom/vitest';
// cleanup desmonta lo que se pintó en cada prueba.
import { cleanup } from '@testing-library/react';
// Gancho de Vitest que corre después de cada prueba.
import { afterEach } from 'vitest';

// Tras cada prueba: DOM limpio y localStorage vacío.
afterEach(() => {
  // Desmonta los componentes.
  cleanup();
  // Borra el carrito guardado.
  localStorage.clear();
}); // Cierra el bloque.
