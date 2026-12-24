// Pruebas de la traducción de errores.

// Funciones de prueba.
import { describe, expect, it } from 'vitest';
// Clase de error de GraphQL de Apollo.
import { CombinedGraphQLErrors } from '@apollo/client/errors';
// Función a probar.
import { toUiError } from './errors';

// Grupo de pruebas.
describe('toUiError', () => {
  // Errores de campo.
  it('convierte los errores de campo en un objeto campo → mensaje', () => {
    // Error como lo enviaría la API.
    const error = new CombinedGraphQLErrors({ data: null }, [
      // Un único error con dos campos.
      { message: 'Revisa los datos del formulario.', extensions: { code: 'BAD_USER_INPUT', fields: [{ field: 'customerEmail', messages: ['Escribe un correo válido.'] }] } },
    ]); // Cierra el bloque.
    // Resultado esperado.
    expect(toUiError(error)).toMatchObject({ code: 'BAD_USER_INPUT', fields: { customerEmail: 'Escribe un correo válido.' } });
  }); // Cierra el bloque.

  // Error de red.
  it('reconoce cuando la API no responde', () => {
    // fetch lanza TypeError cuando no puede conectar.
    expect(toUiError(new TypeError('Failed to fetch')).code).toBe('NETWORK_ERROR');
  }); // Cierra el bloque.
}); // Cierra el bloque.
