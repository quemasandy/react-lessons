// Pruebas del carrito y del envío del pedido.

// Funciones de prueba.
import { describe, expect, it } from 'vitest';
// Consultas y usuario simulado.
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event'; // Importa userEvent.
// Utilidad de render.
import { renderWithProviders } from '../test/render';
// Mutación.
import { CREATE_ORDER_MUTATION } from '../graphql/operations';
// Página.
import { CartPage } from './CartPage';

// Carrito con 3 unidades de un café que en realidad tiene 1.
const cart = { lines: [{ productId: 'p1', name: 'Café de Zaruma', priceCents: 1890, quantity: 3, stock: 3 }] };

// Variables que enviará el formulario.
const variables = { input: { customerName: 'Ana', customerEmail: 'ana@example.com', items: [{ productId: 'p1', quantity: 3 }] } };

// Rellena y envía el formulario.
async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  // Nombre.
  await user.type(screen.getByLabelText('Nombre'), 'Ana');
  // Correo.
  await user.type(screen.getByLabelText('Correo'), 'ana@example.com');
  // Enviar.
  await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));
} // Cierra el bloque.

// Grupo de pruebas.
describe('CartPage', () => {
  // Error de stock de la API.
  it('explica el error de stock y permite ajustar las cantidades', async () => {
    // Usuario simulado.
    const user = userEvent.setup();
    // La API responde con INSUFFICIENT_STOCK.
    const mocks = [
      { // Abre el objeto.
        // Petición esperada.
        request: { query: CREATE_ORDER_MUTATION, variables },
        // Respuesta con error de negocio.
        result: {
          // Sin datos.
          data: null,
          // El error tal como lo formatea la API.
          errors: [
            { // Abre el objeto.
              // Mensaje del servidor.
              message: 'No hay stock suficiente para: «Café de Zaruma» (pediste 3, quedan 1).',
              // Código y detalle.
              extensions: { code: 'INSUFFICIENT_STOCK', shortages: [{ productId: 'p1', productName: 'Café de Zaruma', requested: 3, available: 1 }] },
            }, // Cierra el bloque.
          ], // Cierra el bloque.
        }, // Cierra el bloque.
      }, // Cierra el bloque.
    ]; // Cierra el bloque.
    // Pintamos el carrito.
    renderWithProviders(<CartPage />, { mocks, cart, route: '/carrito', path: '/carrito' });
    // Enviamos.
    await fillAndSubmit(user);
    // Aparece el detalle por producto.
    expect(await screen.findByText('Café de Zaruma: pediste 3, quedan 1.')).toBeInTheDocument();
    // Ajustamos.
    await user.click(screen.getByRole('button', { name: 'Ajustar cantidades al stock disponible' }));
    // La cantidad bajó a 1.
    expect(screen.getByLabelText('Cantidad de Café de Zaruma')).toHaveValue(1);
  }); // Cierra el bloque.

  // Errores de campo.
  it('marca los campos que la API rechaza', async () => {
    // Usuario simulado.
    const user = userEvent.setup();
    // La API responde con BAD_USER_INPUT.
    const mocks = [
      { // Abre el objeto.
        // Petición esperada.
        request: { query: CREATE_ORDER_MUTATION, variables },
        // Error de validación.
        result: { data: null, errors: [{ message: 'Revisa los datos del formulario.', extensions: { code: 'BAD_USER_INPUT', fields: [{ field: 'customerEmail', messages: ['Escribe un correo válido.'] }] } }] },
      }, // Cierra el bloque.
    ]; // Cierra el bloque.
    // Pintamos el carrito.
    renderWithProviders(<CartPage />, { mocks, cart, route: '/carrito', path: '/carrito' });
    // Enviamos.
    await fillAndSubmit(user);
    // El mensaje aparece junto al campo...
    expect(await screen.findByText('Escribe un correo válido.')).toBeInTheDocument();
    // ...y el campo queda marcado como inválido.
    expect(screen.getByLabelText('Correo')).toHaveAttribute('aria-invalid', 'true');
  }); // Cierra el bloque.

  // Camino feliz.
  it('crea el pedido, vacía el carrito y navega al detalle', async () => {
    // Usuario simulado.
    const user = userEvent.setup();
    // Pedido devuelto por la API.
    const order = {
      // Tipo.
      __typename: 'Order' as const,
      // Id.
      id: 'o1',
      // Estado.
      status: 'PENDING' as const,
      // Cliente.
      customerName: 'Ana',
      // Correo.
      customerEmail: 'ana@example.com',
      // Total.
      totalCents: 5670,
      // Fechas.
      createdAt: '2026-12-24T10:00:00.000Z',
      // Fecha de modificación.
      updatedAt: '2026-12-24T10:00:00.000Z',
      // Transiciones.
      allowedTransitions: ['CONFIRMED', 'CANCELLED'] as const,
      // Líneas.
      items: [{ __typename: 'OrderItem' as const, id: 'i1', quantity: 3, unitPriceCents: 1890, subtotalCents: 5670, product: { __typename: 'Product' as const, id: 'p1', name: 'Café de Zaruma', stock: 0, inStock: false } }],
    }; // Cierra el bloque.
    // Respuesta exitosa.
    const mocks = [{ request: { query: CREATE_ORDER_MUTATION, variables }, result: { data: { createOrder: order } } }];
    // Pintamos el carrito.
    renderWithProviders(<CartPage />, { mocks, cart, route: '/carrito', path: '/carrito' });
    // Enviamos.
    await fillAndSubmit(user);
    // Llegamos a la página del pedido.
    expect(await screen.findByText('Página del pedido')).toBeInTheDocument();
    // El carrito guardado quedó vacío.
    expect(JSON.parse(localStorage.getItem('catalogo-graphql.cart') ?? '{}')).toEqual({ lines: [] });
  }); // Cierra el bloque.
}); // Cierra el bloque.
