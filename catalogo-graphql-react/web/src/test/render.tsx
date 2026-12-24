// Utilidad para pintar una pantalla con Apollo simulado, router en memoria y carrito.

// render de Testing Library.
import { render } from '@testing-library/react';
// MockedProvider responde a las operaciones con datos que definimos en cada prueba, sin red.
import { MockedProvider, type MockedProviderProps } from '@apollo/client/testing/react';
// Router en memoria para elegir la URL inicial.
import { MemoryRouter, Route, Routes } from 'react-router';
// Tipo de un elemento de React.
import type { ReactElement } from 'react';
// Misma caché que la app real (con la política de paginación).
import { createCache } from '../apollo/client';
// Carrito.
import { CartProvider } from '../cart/CartContext';
import type { CartState } from '../cart/cart-reducer'; // Importa CartState.

// Opciones de la utilidad.
type Options = {
  // Respuestas simuladas.
  mocks?: MockedProviderProps['mocks'];
  // URL inicial.
  route?: string;
  // Patrón de la ruta (por ejemplo /pedidos/:id).
  path?: string;
  // Carrito inicial.
  cart?: CartState;
}; // Cierra el bloque.

// Pinta `ui` dentro de los providers.
export function renderWithProviders(ui: ReactElement, { mocks = [], route = '/', path = '/', cart }: Options = {}) {
  // Devolvemos lo que devuelve render (consultas, rerender...).
  return render(
    // Apollo simulado.
    <MockedProvider mocks={mocks} cache={createCache()}>
      {/* Router con la URL inicial. */}
      <MemoryRouter initialEntries={[route]}>
        {/* Carrito. */}
        <CartProvider initialCart={cart}>
          {/* Contenedor de rutas. */}
          <Routes>
            {/* La pantalla en su ruta. */}
            <Route path={path} element={ui} />
            {/* Destino de navegaciones para comprobarlas. */}
            <Route path="/pedidos/:id" element={<p>Página del pedido</p>} />
          {/* Cierra <Routes>. */}
          </Routes>
        {/* Cierra <CartProvider>. */}
        </CartProvider>
      {/* Cierra <MemoryRouter>. */}
      </MemoryRouter>
    {/* Cierra <MockedProvider>. */}
    </MockedProvider>,
  // Cierra el paréntesis.
  );
} // Cierra el bloque.
