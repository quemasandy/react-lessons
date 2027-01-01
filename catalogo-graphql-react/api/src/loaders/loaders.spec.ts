// Pruebas del DataLoader de productos: comprueba que N búsquedas se convierten en UNA consulta.

// Funciones de prueba de Vitest (describe agrupa, it define un caso, expect comprueba).
import { describe, it, expect, vi } from 'vitest';
// Fábrica de loaders.
import { createLoaders, type ProductReader } from './loaders';

// Grupo de pruebas.
describe('productById loader', () => {
  // Hace una sola consulta y respeta el orden.
  it('agrupa las búsquedas en un solo findMany y respeta el orden de los ids', async () => {
    // Doble de Prisma: devuelve las filas en un orden distinto al pedido, como podría hacer PostgreSQL.
    const findMany = vi.fn().mockResolvedValue([{ id: 'p2', name: 'Dos' }, { id: 'p1', name: 'Uno' }]);
    // Creamos los loaders con el doble.
    const loaders = createLoaders({ product: { findMany } } as unknown as ProductReader);
    // Tres load() en el mismo tick, uno repetido y uno inexistente.
    const result = await Promise.all([
      // Primer producto.
      loaders.productById.load('p1'),
      // Segundo producto.
      loaders.productById.load('p2'),
      // Repetido: DataLoader lo sirve desde su caché.
      loaders.productById.load('p1'),
      // No existe.
      loaders.productById.load('p3'),
    ]); // Cierra el bloque.
    // Una única consulta a la base...
    expect(findMany).toHaveBeenCalledTimes(1);
    // ...con los ids sin repetir.
    expect(findMany).toHaveBeenCalledWith({ where: { id: { in: ['p1', 'p2', 'p3'] } } });
    // Cada load() recibe su producto, en orden, y null para el que falta.
    expect(result.map((product) => product?.id ?? null)).toEqual(['p1', 'p2', 'p1', null]);
  }); // Cierra el bloque.
}); // Cierra el bloque.
