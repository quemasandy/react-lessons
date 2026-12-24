// Pruebas de la página del catálogo con respuestas GraphQL simuladas.

// Funciones de prueba.
import { describe, expect, it } from 'vitest';
// Consultas de pantalla y simulación de usuario.
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event'; // Importa userEvent.
// Utilidad de render.
import { renderWithProviders } from '../test/render';
// Operaciones.
import { CATEGORIES_QUERY, PRODUCTS_QUERY } from '../graphql/operations';
// Página.
import { CatalogPage, PAGE_SIZE } from './CatalogPage';
// Layout para ver el contador del carrito.
import { Layout } from '../components/Layout';
// Router para anidar la página en el layout.
import { Route, Routes } from 'react-router';

// Crea un producto simulado con __typename (Apollo lo necesita para normalizar).
function product(id: string, name: string, stock: number) {
  // Objeto con todos los campos del fragmento ProductFields.
  return { __typename: 'Product' as const, id, name, description: 'Desc', category: 'Café', priceCents: 1450, stock, inStock: stock > 0, imageUrl: null };
} // Cierra el bloque.

// Página de productos simulada.
function page(nodes: ReturnType<typeof product>[], hasNextPage: boolean, endCursor: string | null, totalCount: number) {
  // Forma de ProductConnection.
  return {
    // Raíz de la respuesta.
    products: {
      // Tipo.
      __typename: 'ProductConnection' as const,
      // Total.
      totalCount,
      // Página.
      pageInfo: { __typename: 'PageInfo' as const, hasNextPage, endCursor },
      // Edges.
      edges: nodes.map((node) => ({ __typename: 'ProductEdge' as const, cursor: `c-${node.id}`, node })),
    }, // Cierra el bloque.
  }; // Cierra el bloque.
} // Cierra el bloque.

// Respuesta de categorías.
const categoriesMock = { request: { query: CATEGORIES_QUERY }, result: { data: { categories: ['Café'] } } };

// Grupo de pruebas.
describe('CatalogPage', () => {
  // Pinta productos y pagina.
  it('muestra los productos y junta la página siguiente al pulsar "Cargar más"', async () => {
    // Usuario simulado.
    const user = userEvent.setup();
    // Dos respuestas: primera página y segunda con el cursor.
    const mocks = [
      // Categorías.
      categoriesMock,
      // Primera página.
      { request: { query: PRODUCTS_QUERY, variables: { filter: {}, first: PAGE_SIZE } }, result: { data: page([product('1', 'Café de Loja', 5)], true, 'c-1', 2) } },
      // Segunda página.
      { request: { query: PRODUCTS_QUERY, variables: { filter: {}, first: PAGE_SIZE, after: 'c-1' } }, result: { data: page([product('2', 'Molino', 0)], false, 'c-2', 2) } },
    ]; // Cierra el bloque.
    // Pintamos la página.
    renderWithProviders(<CatalogPage />, { mocks });
    // Aparece el primer producto.
    expect(await screen.findByRole('article', { name: 'Café de Loja' })).toBeInTheDocument();
    // Pedimos más.
    await user.click(screen.getByRole('button', { name: 'Cargar más' }));
    // Aparece el segundo...
    const molino = await screen.findByRole('article', { name: 'Molino' });
    // ...agotado.
    expect(within(molino).getByRole('button', { name: 'Sin stock' })).toBeDisabled();
    // Y el primero sigue: la caché juntó las dos páginas.
    expect(screen.getByRole('article', { name: 'Café de Loja' })).toBeInTheDocument();
    // Ya no hay más páginas.
    expect(screen.queryByRole('button', { name: 'Cargar más' })).not.toBeInTheDocument();
  }); // Cierra el bloque.

  // Añadir al carrito actualiza el contador.
  it('añade al carrito', async () => {
    // Usuario simulado.
    const user = userEvent.setup();
    // Una página.
    const mocks = [categoriesMock, { request: { query: PRODUCTS_QUERY, variables: { filter: {}, first: PAGE_SIZE } }, result: { data: page([product('1', 'Café de Loja', 5)], false, 'c-1', 1) } }];
    // Pintamos el catálogo dentro del layout.
    renderWithProviders(
      // Rutas anidadas como en App.tsx.
      <Routes>
        {/* Declaración de una ruta. */}
        <Route element={<Layout />}>
          {/* Declaración de una ruta. */}
          <Route index element={<CatalogPage />} />
        {/* Cierra <Route>. */}
        </Route>
      {/* Cierra <Routes>. */}
      </Routes>,
      // Ruta comodín para que el árbol interno decida.
      { mocks, path: '/*' },
    // Cierra el paréntesis.
    );
    // Tarjeta del producto.
    const card = await screen.findByRole('article', { name: 'Café de Loja' });
    // Pulsamos "Añadir".
    await user.click(within(card).getByRole('button', { name: 'Añadir' }));
    // El contador del carrito marca 1.
    expect(screen.getByRole('link', { name: 'Carrito, 1 unidades' })).toBeInTheDocument();
  }); // Cierra el bloque.

  // Error de red visible.
  it('muestra un aviso si la API no responde', async () => {
    // La consulta falla como un fetch sin conexión.
    const mocks = [categoriesMock, { request: { query: PRODUCTS_QUERY, variables: { filter: {}, first: PAGE_SIZE } }, error: new TypeError('Failed to fetch') }];
    // Pintamos la página.
    renderWithProviders(<CatalogPage />, { mocks });
    // Aparece la alerta con la pista.
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar con la API');
  }); // Cierra el bloque.
}); // Cierra el bloque.
