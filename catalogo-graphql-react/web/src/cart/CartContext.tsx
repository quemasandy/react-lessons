// Contexto del carrito: comparte el estado entre el catálogo, la cabecera y la página del carrito.

// Herramientas de React para reducer y efectos.
import { useEffect, useReducer, type ReactNode } from 'react';
// Objeto de contexto (en su propio archivo para que la recarga rápida de Vite funcione bien).
import { CartContext } from './cart-context';
// Reducer y tipos.
import { cartReducer, EMPTY_CART, type CartState } from './cart-reducer';

// Clave de localStorage donde guardamos el carrito.
const STORAGE_KEY = 'catalogo-graphql.cart';

// Lee el carrito guardado, o devuelve uno vacío si no hay o está corrupto.
function loadCart(): CartState {
  // localStorage puede fallar (modo privado) o tener texto inválido.
  try {
    // Texto guardado.
    const raw = localStorage.getItem(STORAGE_KEY);
    // Si existe, lo convertimos en objeto.
    return raw ? (JSON.parse(raw) as CartState) : EMPTY_CART;
  } catch {
    // Ante cualquier problema, carrito vacío.
    return EMPTY_CART;
  }
}

// Props del Provider.
type CartProviderProps = {
  // Componentes que tendrán acceso al carrito.
  children: ReactNode;
  // Estado inicial opcional (lo usan las pruebas).
  initialCart?: CartState;
};

// Provider: envuelve la app y guarda el carrito en localStorage en cada cambio.
export function CartProvider({ children, initialCart }: CartProviderProps) {
  // useReducer con inicializador perezoso: loadCart solo se llama una vez.
  const [cart, dispatch] = useReducer(cartReducer, initialCart, (initial) => initial ?? loadCart());
  // Sincronizamos con localStorage cuando cambia el carrito (esto sí es un efecto: habla con algo externo a React).
  useEffect(() => {
    // Guardamos como texto.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);
  // Entregamos estado y dispatch a los hijos.
  return <CartContext.Provider value={{ cart, dispatch }}>{children}</CartContext.Provider>;
}
