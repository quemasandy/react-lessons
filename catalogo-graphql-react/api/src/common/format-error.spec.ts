// Pruebas del filtro de errores: qué ve el cliente.

// Funciones de prueba de Vitest (describe agrupa, it define un caso, expect comprueba).
import { describe, it, expect, beforeAll, vi } from 'vitest';
// Logger para silenciar el registro en las pruebas.
import { Logger } from '@nestjs/common';
// Función a probar.
import { formatError } from './format-error';

// Grupo de pruebas.
describe('formatError', () => {
  // Silenciamos los logs de error durante estas pruebas.
  beforeAll(() => vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined));

  // Los errores de negocio pasan con su código y datos, sin traza.
  it('deja pasar los errores de negocio sin la traza interna', () => {
    // Error tal como lo formatearía Apollo.
    const result = formatError({ message: 'Sin stock', extensions: { code: 'INSUFFICIENT_STOCK', shortages: [], stacktrace: ['...'] } }, null);
    // Conserva mensaje, código y datos, pero no la traza.
    expect(result).toEqual({ message: 'Sin stock', extensions: { code: 'INSUFFICIENT_STOCK', shortages: [] } });
  }); // Cierra el bloque.

  // Los errores inesperados se ocultan.
  it('oculta el mensaje de un error inesperado', () => {
    // Un error de base de datos que no debería ver el usuario.
    const result = formatError({ message: 'connection refused 10.0.0.5:5432', path: ['products'], extensions: { code: 'INTERNAL_SERVER_ERROR' } }, new Error('x'));
    // El cliente solo ve el mensaje genérico.
    expect(result).toEqual({ message: 'Ocurrió un error inesperado. Inténtalo de nuevo.', path: ['products'], extensions: { code: 'INTERNAL_SERVER_ERROR' } });
  }); // Cierra el bloque.
}); // Cierra el bloque.
