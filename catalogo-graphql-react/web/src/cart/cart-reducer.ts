// Estado del carrito como reducer puro: fácil de probar y sin dependencias de React.

// Una línea del carrito. Guardamos lo necesario para mostrarla sin pedir nada a la API.
export type CartLine = {
  // Producto.
  productId: string;
  // Nombre para mostrar.
  name: string;
  // Precio unitario en centavos (el definitivo lo calcula la API al crear el pedido).
  priceCents: number;
  // Unidades elegidas.
  quantity: number;
  // Stock conocido; limita cuánto se puede añadir.
  stock: number;
}; // Cierra el bloque.

// Estado completo: las líneas en el orden en que se añadieron.
export type CartState = { lines: CartLine[] };

// Acciones que entiende el reducer.
export type CartAction =
  // Añade unidades de un producto.
  | { type: 'add'; product: Omit<CartLine, 'quantity'>; quantity: number }
  // Fija la cantidad de una línea.
  | { type: 'setQuantity'; productId: string; quantity: number }
  // Quita una línea.
  | { type: 'remove'; productId: string }
  // Ajusta cantidades al stock real que informó la API.
  | { type: 'applyStock'; stock: { productId: string; available: number }[] }
  // Vacía el carrito.
  | { type: 'clear' };

// Carrito vacío.
export const EMPTY_CART: CartState = { lines: [] };

// Limita un número entre un mínimo y un máximo.
function clamp(value: number, min: number, max: number): number {
  // Primero el máximo, luego el mínimo.
  return Math.max(min, Math.min(max, value));
} // Cierra el bloque.

// El reducer recibe el estado actual y una acción, y devuelve el estado nuevo SIN modificar el anterior.
export function cartReducer(state: CartState, action: CartAction): CartState {
  // Elegimos según el tipo de acción.
  switch (action.type) {
    // Añadir.
    case 'add': {
      // ¿Ya está en el carrito?
      const existing = state.lines.find((line) => line.productId === action.product.productId);
      // Si ya está, sumamos y actualizamos precio y stock con los datos más recientes.
      if (existing) {
        // Nueva lista con esa línea reemplazada.
        return {
          // Recorremos las líneas.
          lines: state.lines.map((line) =>
            // Solo cambia la línea del producto.
            line.productId === existing.productId
              // Sumamos sin superar el stock.
              ? { ...line, ...action.product, quantity: clamp(line.quantity + action.quantity, 1, action.product.stock) }
              // Las demás quedan igual.
              : line,
          ), // Cierra el paréntesis.
        }; // Cierra el bloque.
      } // Cierra el bloque.
      // Sin stock no se añade nada.
      if (action.product.stock < 1) return state;
      // Línea nueva al final.
      return { lines: [...state.lines, { ...action.product, quantity: clamp(action.quantity, 1, action.product.stock) }] };
    } // Cierra el bloque.
    // Cambiar cantidad.
    case 'setQuantity':
      // Ajustamos solo esa línea, entre 1 y su stock.
      return { lines: state.lines.map((line) => (line.productId === action.productId ? { ...line, quantity: clamp(action.quantity, 1, Math.max(line.stock, 1)) } : line)) };
    // Quitar.
    case 'remove':
      // Filtramos la línea.
      return { lines: state.lines.filter((line) => line.productId !== action.productId) };
    // Ajustar al stock real.
    case 'applyStock': {
      // Mapa productId → disponible.
      const available = new Map(action.stock.map((s) => [s.productId, s.available]));
      // Actualizamos stock y cantidad; las líneas agotadas desaparecen.
      return {
        // Lista nueva.
        lines: state.lines
          // Aplicamos el stock informado (o dejamos la línea como estaba).
          .map((line) => (available.has(line.productId) ? { ...line, stock: available.get(line.productId)!, quantity: Math.min(line.quantity, available.get(line.productId)!) } : line))
          // Quitamos las que quedaron en cero.
          .filter((line) => line.quantity > 0),
      }; // Cierra el bloque.
    } // Cierra el bloque.
    // Vaciar.
    case 'clear':
      // Estado inicial.
      return EMPTY_CART;
  } // Cierra el bloque.
} // Cierra el bloque.

// Total del carrito en centavos (solo informativo).
export function cartTotalCents(state: CartState): number {
  // Suma de precio por cantidad.
  return state.lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);
} // Cierra el bloque.

// Número de unidades en el carrito.
export function cartCount(state: CartState): number {
  // Suma de cantidades.
  return state.lines.reduce((sum, line) => sum + line.quantity, 0);
} // Cierra el bloque.
