// Objeto de contexto del carrito, compartido por el Provider y el hook useCart.

// createContext crea el "canal" por el que los componentes reciben el carrito.
import { createContext } from 'react';
// Tipos del reducer.
import type { CartAction, CartState } from './cart-reducer';

// Lo que expone el contexto.
export type CartContextValue = { cart: CartState; dispatch: (action: CartAction) => void };

// Contexto vacío por defecto; useCart avisa si falta el Provider.
export const CartContext = createContext<CartContextValue | null>(null);
