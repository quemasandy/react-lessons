// Pruebas de la máquina de estados de pedidos.

// Funciones de prueba de Vitest (describe agrupa, it define un caso, expect comprueba).
import { describe, it, expect } from 'vitest';
// Funciones y enum a probar.
import { allowedTransitions, canTransition, OrderStatus } from './order-status';

// Grupo de pruebas.
describe('máquina de estados del pedido', () => {
  // El camino feliz completo está permitido paso a paso.
  it('permite PENDING → CONFIRMED → SHIPPED → DELIVERED', () => {
    // Primer paso.
    expect(canTransition(OrderStatus.PENDING, OrderStatus.CONFIRMED)).toBe(true);
    // Segundo paso.
    expect(canTransition(OrderStatus.CONFIRMED, OrderStatus.SHIPPED)).toBe(true);
    // Tercer paso.
    expect(canTransition(OrderStatus.SHIPPED, OrderStatus.DELIVERED)).toBe(true);
  }); // Cierra el bloque.

  // No se puede saltar pasos.
  it('impide saltar de PENDING a DELIVERED', () => {
    // Salto prohibido.
    expect(canTransition(OrderStatus.PENDING, OrderStatus.DELIVERED)).toBe(false);
  }); // Cierra el bloque.

  // Un pedido enviado ya no se cancela.
  it('impide cancelar un pedido enviado', () => {
    // Cancelación tardía.
    expect(canTransition(OrderStatus.SHIPPED, OrderStatus.CANCELLED)).toBe(false);
  }); // Cierra el bloque.

  // Los estados finales no tienen salida.
  it.each([OrderStatus.DELIVERED, OrderStatus.CANCELLED])('%s es un estado final', (status) => {
    // Lista vacía.
    expect(allowedTransitions(status)).toEqual([]);
  }); // Cierra el bloque.
}); // Cierra el bloque.
