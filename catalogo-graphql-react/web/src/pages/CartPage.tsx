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
import { cartTotalCents } from '../cart/cart-reducer'; // Importa cartTotalCents.
// Mutación tipada.
import { CREATE_ORDER_MUTATION } from '../graphql/operations';
// Errores y formato.
import { toUiError, type UiError } from '../lib/errors';
import { formatCents } from '../lib/money'; // Importa formatCents.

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
      // Lo mismo con las páginas del catálogo: un producto pudo agotarse (o volver, al cancelar) y cambiar
      // qué productos entran en un filtro como «Solo con stock» y el total. Se volverán a pedir al visitarlas.
      cache.evict({ fieldName: 'products' });
      // Limpia los objetos que quedaron sin referencias.
      cache.gc();
    }, // Cierra el bloque.
  }); // Cierra el bloque.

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
      }); // Cierra el bloque.
      // Id del pedido creado.
      const orderId = result.data?.createOrder.id;
      // Si llegó, vaciamos el carrito y vamos al detalle.
      if (orderId) {
        // Vaciar.
        dispatch({ type: 'clear' });
        // Ir al pedido.
        navigate(`/pedidos/${orderId}`);
      } // Cierra el bloque.
    } catch (error) { // Si algo falla, se ejecuta este bloque.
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
        }); // Cierra el bloque.
      } // Cierra el bloque.
    } // Cierra el bloque.
  } // Cierra el bloque.

  // Ajusta las cantidades a lo que la API dijo que queda.
  function handleAdjust() {
    // Sin error de stock no hay nada que ajustar.
    if (!uiError) return;
    // Aplicamos los disponibles al carrito.
    dispatch({ type: 'applyStock', stock: uiError.shortages.map((s) => ({ productId: s.productId, available: s.available })) });
    // El aviso ya no aplica.
    setUiError(null);
  } // Cierra el bloque.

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
          {/* Texto y enlace de vuelta al catálogo. */}
          Tu carrito está vacío. <Link to="/">Ver el catálogo</Link>
        {/* Cierra <p>. */}
        </p>
      {/* Cierra <section>. */}
      </section>
    // Cierra el paréntesis.
    );
  } // Cierra el bloque.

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
          {/* Fila de la tabla. */}
          <tr>
            {/* Celda de encabezado. */}
            <th>Producto</th>
            {/* Celda de encabezado. */}
            <th>Cantidad</th>
            {/* Celda de encabezado. */}
            <th>Subtotal</th>
            {/* Celda de encabezado. */}
            <th>
              {/* Texto en línea. */}
              <span className="sr-only">Acciones</span>
            {/* Cierra <th>. */}
            </th>
          {/* Cierra <tr>. */}
          </tr>
        {/* Cierra <thead>. */}
        </thead>
        {/* Una fila por línea. */}
        <tbody>
          {/* Recorre la lista y pinta un elemento por cada valor. */}
          {cart.lines.map((line) => (
            // Clave estable.
            <tr key={line.productId}>
              {/* Nombre y precio unitario. */}
              <td>
                {/* Muestra el valor en pantalla. */}
                {line.name}
                {/* Salto de línea. */}
                <br />
                {/* Texto en línea. */}
                <span className="muted">{formatCents(line.priceCents)} c/u</span>
              {/* Cierra <td>. */}
              </td>
              {/* Cantidad editable. */}
              <td>
                {/* Campo de entrada. */}
                <input
                  // Número.
                  type="number"
                  // Nombre accesible.
                  aria-label={`Cantidad de ${line.name}`}
                  // Límites.
                  min={1}
                  // Máximo: el stock conocido (al menos 1 para que el campo sea válido).
                  max={Math.max(line.stock, 1)}
                  // Valor actual.
                  value={line.quantity}
                  // Actualiza el carrito.
                  onChange={(event) => dispatch({ type: 'setQuantity', productId: line.productId, quantity: Number(event.target.value) || 1 })}
                // Cierra la etiqueta.
                />
              {/* Cierra <td>. */}
              </td>
              {/* Subtotal. */}
              <td>{formatCents(line.priceCents * line.quantity)}</td>
              {/* Quitar. */}
              <td>
                {/* Botón. */}
                <button type="button" className="button link" onClick={() => dispatch({ type: 'remove', productId: line.productId })}>
                  {/* Texto visible. */}
                  Quitar
                {/* Cierra <button>. */}
                </button>
              {/* Cierra <td>. */}
              </td>
            {/* Cierra <tr>. */}
            </tr>
          // Cierra el bloque.
          ))}
        {/* Cierra <tbody>. */}
        </tbody>
      {/* Cierra <table>. */}
      </table>
      {/* Total estimado: el definitivo lo calcula la API. */}
      <p className="total">
        {/* Texto visible. */}
        Total estimado: <strong>{formatCents(cartTotalCents(cart))}</strong>
      {/* Cierra <p>. */}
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
              {/* Lista sin orden. */}
              <ul>
                {/* Recorre la lista y pinta un elemento por cada valor. */}
                {uiError.shortages.map((s) => (
                  // Un elemento por producto.
                  <li key={s.productId}>
                    {/* Nombre, unidades pedidas y lo que queda. */}
                    {s.productName}: pediste {s.requested}, {s.available === 0 ? 'está agotado' : `quedan ${s.available}`}.
                  {/* Cierra <li>. */}
                  </li>
                // Cierra el bloque.
                ))}
              {/* Cierra <ul>. */}
              </ul>
              {/* Ajuste automático. */}
              <button type="button" className="button secondary" onClick={handleAdjust}>
                {/* Texto visible. */}
                Ajustar cantidades al stock disponible
              {/* Cierra <button>. */}
              </button>
            {/* Cierra el fragmento. */}
            </>
          // Cierra la expresión de JSX.
          )}
        {/* Cierra <div>. */}
        </div>
      // Cierra la expresión de JSX.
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
        {/* Cierra <label>. */}
        </label>
        {/* Error del campo nombre que devolvió la API. */}
        {uiError?.fields.customerName && (
          // Párrafo de texto.
          <p id="name-error" className="field-error">
            {/* Muestra el valor en pantalla. */}
            {uiError.fields.customerName}
          {/* Cierra <p>. */}
          </p>
        // Cierra la expresión de JSX.
        )}
        {/* Correo. */}
        <label>
          {/* Texto. */}
          Correo
          {/* Campo de correo. */}
          <input type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} aria-invalid={Boolean(uiError?.fields.customerEmail)} aria-describedby="email-error" />
        {/* Cierra <label>. */}
        </label>
        {/* Error del campo correo. */}
        {uiError?.fields.customerEmail && (
          // Párrafo de texto.
          <p id="email-error" className="field-error">
            {/* Muestra el valor en pantalla. */}
            {uiError.fields.customerEmail}
          {/* Cierra <p>. */}
          </p>
        // Cierra la expresión de JSX.
        )}
        {/* Enviar. */}
        <button type="submit" className="button" disabled={loading}>
          {/* Muestra el valor en pantalla. */}
          {loading ? 'Enviando…' : 'Confirmar pedido'}
        {/* Cierra <button>. */}
        </button>
      {/* Cierra <form>. */}
      </form>
    {/* Cierra <section>. */}
    </section>
  // Cierra el paréntesis.
  );
} // Cierra el bloque.
