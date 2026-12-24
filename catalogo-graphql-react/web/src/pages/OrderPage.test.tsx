// Pruebas del detalle de pedido y sus cambios de estado.

// Funciones de prueba.
import { describe, expect, it } from 'vitest';
// Consultas y usuario simulado.
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event'; // Importa userEvent.
// Utilidad de render.
import { renderWithProviders } from '../test/render';
// Operaciones.
import { ORDER_QUERY, UPDATE_ORDER_STATUS_MUTATION } from '../graphql/operations';
// Página.
import { OrderPage } from './OrderPage';

// Crea un pedido simulado con el estado y las transiciones dadas.
function order(status: string, allowedTransitions: string[]) {
  // Forma del fragmento OrderFields.
  return {
    // Tipo.
    __typename: 'Order',
    // Id.
    id: 'o1',
    // Estado.
    status,
    // Cliente.
    customerName: 'Ana',
    // Correo.
    customerEmail: 'ana@example.com',
    // Total.
    totalCents: 1450,
    // Fechas.
    createdAt: '2026-12-24T10:00:00.000Z',
    // Modificación.
    updatedAt: '2026-12-24T10:00:00.000Z',
    // Transiciones.
    allowedTransitions,
    // Líneas.
    items: [{ __typename: 'OrderItem', id: 'i1', quantity: 1, unitPriceCents: 1450, subtotalCents: 1450, product: { __typename: 'Product', id: 'p1', name: 'Café de Loja', stock: 4, inStock: true } }],
  }; // Cierra el bloque.
} // Cierra el bloque.

// Grupo de pruebas.
describe('OrderPage', () => {
  // Botones según allowedTransitions y actualización por caché.
  it('muestra solo las transiciones permitidas y actualiza el estado tras la mutación', async () => {
    // Usuario simulado.
    const user = userEvent.setup();
    // Consulta inicial y mutación.
    const mocks = [
      // Pedido pendiente.
      { request: { query: ORDER_QUERY, variables: { id: 'o1' } }, result: { data: { order: order('PENDING', ['CONFIRMED', 'CANCELLED']) } } },
      // Confirmación.
      { request: { query: UPDATE_ORDER_STATUS_MUTATION, variables: { input: { orderId: 'o1', status: 'CONFIRMED' } } }, result: { data: { updateOrderStatus: order('CONFIRMED', ['SHIPPED', 'CANCELLED']) } } },
    ]; // Cierra el bloque.
    // Pintamos el detalle.
    renderWithProviders(<OrderPage />, { mocks, route: '/detalle/o1', path: '/detalle/:id' });
    // Estado inicial.
    expect(await screen.findByText('Pendiente')).toBeInTheDocument();
    // No hay botón para entregar todavía.
    expect(screen.queryByRole('button', { name: 'Marcar como entregado' })).not.toBeInTheDocument();
    // Confirmamos.
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));
    // La caché normalizada actualizó Order:o1 y la página se volvió a pintar.
    expect(await screen.findByText('Confirmado')).toBeInTheDocument();
    // Aparece el siguiente paso.
    expect(screen.getByRole('button', { name: 'Marcar como enviado' })).toBeInTheDocument();
  }); // Cierra el bloque.

  // Error de transición.
  it('muestra el error si la API rechaza el cambio', async () => {
    // Usuario simulado.
    const user = userEvent.setup();
    // El pedido ya fue cancelado en otra pestaña.
    const mocks = [
      // Pedido pendiente (dato viejo).
      { request: { query: ORDER_QUERY, variables: { id: 'o1' } }, result: { data: { order: order('PENDING', ['CONFIRMED', 'CANCELLED']) } } },
      // La API lo rechaza.
      {
        // Petición.
        request: { query: UPDATE_ORDER_STATUS_MUTATION, variables: { input: { orderId: 'o1', status: 'CONFIRMED' } } },
        // Error.
        result: { data: null, errors: [{ message: 'Un pedido en CANCELLED no puede pasar a CONFIRMED.', extensions: { code: 'INVALID_STATUS_TRANSITION' } }] },
      }, // Cierra el bloque.
    ]; // Cierra el bloque.
    // Pintamos.
    renderWithProviders(<OrderPage />, { mocks, route: '/detalle/o1', path: '/detalle/:id' });
    // Confirmamos.
    await user.click(await screen.findByRole('button', { name: 'Confirmar pedido' }));
    // Aparece el mensaje del servidor.
    expect(await screen.findByRole('alert')).toHaveTextContent('no puede pasar a CONFIRMED');
  }); // Cierra el bloque.
}); // Cierra el bloque.
