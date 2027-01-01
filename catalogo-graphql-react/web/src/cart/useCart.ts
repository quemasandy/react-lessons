// Hook para leer el carrito desde cualquier componente.

// useContext lee el valor del Provider más cercano.
import { useContext } from 'react';
// Contexto y su tipo.
import { CartContext, type CartContextValue } from './cart-context';

// Devuelve el carrito y su dispatch.
export function useCart(): CartContextValue {
  // Leemos el contexto.
  const value = useContext(CartContext);
  // Si falta el Provider es un error de programación.
  if (!value) throw new Error('useCart debe usarse dentro de <CartProvider>.');
  // Devolvemos el valor.
  return value;
} // Cierra el bloque.
