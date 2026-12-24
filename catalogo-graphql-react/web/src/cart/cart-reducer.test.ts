// Pruebas del reducer del carrito.

// Funciones de prueba.
import { describe, expect, it } from 'vitest';
// Reducer y utilidades.
import { cartCount, cartReducer, cartTotalCents, EMPTY_CART } from './cart-reducer';

// Producto de ejemplo con 3 unidades.
const cafe = { productId: 'p1', name: 'Café', priceCents: 1000, stock: 3 };

// Grupo de pruebas.
describe('cartReducer', () => {
  // No supera el stock al añadir dos veces.
  it('suma cantidades sin pasar del stock', () => {
    // Primera vez: 2 unidades.
    const once = cartReducer(EMPTY_CART, { type: 'add', product: cafe, quantity: 2 });
    // Segunda vez: 2 más, pero solo hay 3.
    const twice = cartReducer(once, { type: 'add', product: cafe, quantity: 2 });
    // Queda en 3.
    expect(twice.lines[0].quantity).toBe(3);
  }); // Cierra el bloque.

  // No añade productos agotados.
  it('ignora productos sin stock', () => {
    // Stock cero.
    const state = cartReducer(EMPTY_CART, { type: 'add', product: { ...cafe, stock: 0 }, quantity: 1 });
    // Carrito vacío.
    expect(state.lines).toHaveLength(0);
  }); // Cierra el bloque.

  // Ajusta al stock que informó la API y quita los agotados.
  it('aplica el stock real y elimina las líneas agotadas', () => {
    // Carrito con dos productos.
    const state = { lines: [{ ...cafe, quantity: 3 }, { productId: 'p2', name: 'Té', priceCents: 500, stock: 5, quantity: 1 }] };
    // La API dice: quedan 1 de café y 0 de té.
    const next = cartReducer(state, { type: 'applyStock', stock: [{ productId: 'p1', available: 1 }, { productId: 'p2', available: 0 }] });
    // Solo queda el café, con 1 unidad.
    expect(next.lines).toEqual([{ ...cafe, stock: 1, quantity: 1 }]);
  }); // Cierra el bloque.

  // Totales.
  it('calcula total y unidades', () => {
    // Dos cafés.
    const state = cartReducer(EMPTY_CART, { type: 'add', product: cafe, quantity: 2 });
    // 2 × 1000.
    expect(cartTotalCents(state)).toBe(2000);
    // 2 unidades.
    expect(cartCount(state)).toBe(2);
  }); // Cierra el bloque.
}); // Cierra el bloque.
