// Página del carrito: editar cantidades, confirmar el pedido con una mutación y mostrar sus errores.

// Estado local del formulario y del error.
import { useState, type FormEvent } from 'react';
// useMutation devuelve una función para ejecutar la mutación y su estado.
// useApolloClient da acceso a la caché para corregirla a mano.
import { useApolloClient, useMutation } from '@apollo/client/react';
// Navegación tras crear el pedido.
import { Link, useNavigate } from 'react-router';
// Carrito.
import { useCart } from '../cart/useCart';
import { cartTotalCents } from '../cart/cart-reducer';
// Mutación tipada.
import { CREATE_ORDER_MUTATION } from '../graphql/operations';
// Errores y formato.
import { toUiError, type UiError } from '../lib/errors';
import { formatCents } from '../lib/money';

// Página del carrito.
export function CartPage() {
  // Carrito.
  const { cart, dispatch } = useCart();
  // Navegación programática.
  const navigate = useNavigate();
  // Campos del formulario.
  const [customerName, setCustomerName] = useState('');
  // Correo.
  const [customerEmail, setCustomerEmail] = useState('');
  // Cliente de Apollo (para tocar la caché).
  const client = useApolloClient();
  // Último error del envío, ya traducido.
  const [uiError, setUiError] = useState<UiError | null>(null);

  // La mutación. `update` corre después de que la caché guardó el resultado.
  const [createOrder, { loading }] = useMutation(CREATE_ORDER_MUTATION, {
    // Ajustes manuales de la caché.
    update(cache) {
      // El stock de cada producto se actualiza solo: la respuesta trae Product { id stock } y la caché normalizada lo reemplaza.
      // Las LISTAS de pedidos no se pueden adivinar, así que las borramos y la página de pedidos las pedirá de nuevo.
      cache.evict({ fieldName: 'orders' });
      // Limpia los objetos que quedaron sin referencias.
      cache.gc();
    },
  });

  // Envía el pedido.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Sin recarga.
    event.preventDefault();
    // Limpiamos el error anterior.
    setUiError(null);
    // Ejecutamos la mutación; si la API devuelve errores, Apollo lanza un CombinedGraphQLErrors.
    try {
      // Variables tipadas por codegen.
      const result = await createOrder({
        // Entrada de la mutación.
        variables: { input: { customerName, customerEmail, items: cart.lines.map((line) => ({ productId: line.productId, quantity: line.quantity })) } },
      });
      // Id del pedido creado.
      const orderId = result.data?.createOrder.id;
      // Si llegó, vaciamos el carrito y vamos al detalle.
      if (orderId) {
        // Vaciar.
        dispatch({ type: 'clear' });
        // Ir al pedido.
        navigate(`/pedidos/${orderId}`);
      }
    } catch (error) {
      // Traducimos el error para la pantalla.
      const translated = toUiError(error);
      // Lo guardamos.
      setUiError(translated);
      // El error trae el stock real: corregimos la caché para que el catálogo deje de mostrar un número viejo.
      for (const shortage of translated.shortages) {
        // cache.modify cambia campos de un objeto ya guardado, identificado como "Product:<id>".
        client.cache.modify({
          // Clave normalizada del producto.
          id: client.cache.identify({ __typename: 'Product', id: shortage.productId }),
          // Nuevos valores de los campos.
          fields: { stock: () => shortage.available, inStock: () => shortage.available > 0 },
        });
      }
    }
  }

  // Ajusta las cantidades a lo que la API dijo que queda.
  function handleAdjust() {
    // Sin error de stock no hay nada que ajustar.
    if (!uiError) return;
    // Aplicamos los disponibles al carrito.
    dispatch({ type: 'applyStock', stock: uiError.shortages.map((s) => ({ productId: s.productId, available: s.available })) });
    // El aviso ya no aplica.
    setUiError(null);
  }

  // Carrito vacío.
  if (cart.lines.length === 0) {
    // Mensaje con enlace al catálogo.
    return (
      // Sección vacía.
      <section>
        {/* Título. */}
        <h1>Carrito</h1>
        {/* Mensaje. */}
        <p>
          Tu carrito está vacío. <Link to="/">Ver el catálogo</Link>
        </p>
      </section>
    );
  }

  // Marcado del carrito.
  return (
    // Sección del carrito.
    <section>
      {/* Título. */}
      <h1>Carrito</h1>
      {/* Tabla de líneas. */}
      <table className="table">
        {/* Encabezados. */}
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Subtotal</th>
            <th>
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        {/* Una fila por línea. */}
        <tbody>
          {cart.lines.map((line) => (
            // Clave estable.
            <tr key={line.productId}>
              {/* Nombre y precio unitario. */}
              <td>
                {line.name}
                <br />
                <span className="muted">{formatCents(line.priceCents)} c/u</span>
              </td>
              {/* Cantidad editable. */}
              <td>
                <input
                  // Número.
                  type="number"
                  // Nombre accesible.
                  aria-label={`Cantidad de ${line.name}`}
                  // Límites.
                  min={1}
                  max={Math.max(line.stock, 1)}
                  // Valor actual.
                  value={line.quantity}
                  // Actualiza el carrito.
                  onChange={(event) => dispatch({ type: 'setQuantity', productId: line.productId, quantity: Number(event.target.value) || 1 })}
                />
              </td>
              {/* Subtotal. */}
              <td>{formatCents(line.priceCents * line.quantity)}</td>
              {/* Quitar. */}
              <td>
                <button type="button" className="button link" onClick={() => dispatch({ type: 'remove', productId: line.productId })}>
                  Quitar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Total estimado: el definitivo lo calcula la API. */}
      <p className="total">
        Total estimado: <strong>{formatCents(cartTotalCents(cart))}</strong>
      </p>

      {/* Error del envío. */}
      {uiError && (
        // Alerta.
        <div className="alert" role="alert">
          {/* Mensaje general del servidor. */}
          <p>{uiError.message}</p>
          {/* Si fue por stock, detalle por producto y botón para ajustar. */}
          {uiError.shortages.length > 0 && (
            // Lista de faltantes.
            <>
              <ul>
                {uiError.shortages.map((s) => (
                  // Un elemento por producto.
                  <li key={s.productId}>
                    {s.productName}: pediste {s.requested}, {s.available === 0 ? 'está agotado' : `quedan ${s.available}`}.
                  </li>
                ))}
              </ul>
              {/* Ajuste automático. */}
              <button type="button" className="button secondary" onClick={handleAdjust}>
                Ajustar cantidades al stock disponible
              </button>
            </>
          )}
        </div>
      )}

      {/* Formulario de compra. noValidate deja la validación a la API para ver sus errores de campo. */}
      <form className="checkout" onSubmit={(event) => void handleSubmit(event)} noValidate>
        {/* Título del formulario. */}
        <h2>Datos de compra</h2>
        {/* Nombre. */}
        <label>
          {/* Texto. */}
          Nombre
          {/* Campo; aria-invalid marca el error para lectores de pantalla. */}
          <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} aria-invalid={Boolean(uiError?.fields.customerName)} aria-describedby="name-error" />
        </label>
        {/* Error del campo nombre que devolvió la API. */}
        {uiError?.fields.customerName && (
          <p id="name-error" className="field-error">
            {uiError.fields.customerName}
          </p>
        )}
        {/* Correo. */}
        <label>
          {/* Texto. */}
          Correo
          {/* Campo de correo. */}
          <input type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} aria-invalid={Boolean(uiError?.fields.customerEmail)} aria-describedby="email-error" />
        </label>
        {/* Error del campo correo. */}
        {uiError?.fields.customerEmail && (
          <p id="email-error" className="field-error">
            {uiError.fields.customerEmail}
          </p>
        )}
        {/* Enviar. */}
        <button type="submit" className="button" disabled={loading}>
          {loading ? 'Enviando…' : 'Confirmar pedido'}
        </button>
      </form>
    </section>
  );
}
