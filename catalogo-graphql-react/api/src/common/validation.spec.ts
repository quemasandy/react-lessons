// Pruebas de la conversión de errores de class-validator.

// Funciones de prueba de Vitest (describe agrupa, it define un caso, expect comprueba).
import { describe, it, expect } from 'vitest';
// Tipo de error de class-validator.
import type { ValidationError } from 'class-validator';
// Función a probar.
import { flattenValidationErrors } from './validation';

// Grupo de pruebas.
describe('flattenValidationErrors', () => {
  // Convierte errores anidados en rutas planas.
  it('arma rutas como items.0.quantity', () => {
    // Error anidado: input.items[0].quantity.
    const errors = [
      // Nivel items.
      {
        // Propiedad con error.
        property: 'items',
        // Hijos: el índice 0.
        children: [{ property: '0', children: [{ property: 'quantity', constraints: { min: 'La cantidad mínima es 1.' }, children: [] }] }],
      }, // Cierra el bloque.
    ] as ValidationError[]; // Cierra la lista y le indica a TypeScript su tipo.
    // Resultado plano.
    expect(flattenValidationErrors(errors)).toEqual([{ field: 'items.0.quantity', messages: ['La cantidad mínima es 1.'] }]);
  }); // Cierra el bloque.
}); // Cierra el bloque.
