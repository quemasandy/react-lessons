// Pruebas de la unión de líneas repetidas.

// Funciones de prueba de Vitest (describe agrupa, it define un caso, expect comprueba).
import { describe, it, expect } from 'vitest';
// Función a probar.
import { mergeItems } from './merge-items';

// Grupo de pruebas.
describe('mergeItems', () => {
  // Suma las cantidades del mismo producto.
  it('suma las líneas repetidas', () => {
    // Dos líneas de "b" y una de "a".
    const result = mergeItems([{ productId: 'b', quantity: 1 }, { productId: 'a', quantity: 2 }, { productId: 'b', quantity: 3 }]);
    // "b" queda con 4 y todo ordenado por id.
    expect(result).toEqual([{ productId: 'a', quantity: 2 }, { productId: 'b', quantity: 4 }]);
  }); // Cierra el bloque.
}); // Cierra el bloque.
