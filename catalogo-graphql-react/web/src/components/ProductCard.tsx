// Tarjeta de un producto del catálogo con selector de cantidad.

// useState guarda la cantidad elegida en la tarjeta.
import { useState } from 'react';
// Carrito.
import { useCart } from '../cart/useCart';
// Tipo generado del fragmento ProductFields.
import type { ProductFieldsFragment } from '../gql/graphql';
// Formato de precio.
import { formatCents } from '../lib/money';

// Props: el producto.
type ProductCardProps = { product: ProductFieldsFragment };

// Tarjeta.
export function ProductCard({ product }: ProductCardProps) {
  // Carrito y su dispatch.
  const { cart, dispatch } = useCart();
  // Cantidad elegida, empieza en 1.
  const [quantity, setQuantity] = useState(1);
  // Unidades de este producto ya en el carrito.
  const inCart = cart.lines.find((line) => line.productId === product.id)?.quantity ?? 0;
  // Lo que todavía se puede añadir.
  const remaining = Math.max(product.stock - inCart, 0);

  // Añade al carrito.
  function handleAdd() {
    // Acción con los datos que el carrito necesita para mostrarse.
    dispatch({ type: 'add', product: { productId: product.id, name: product.name, priceCents: product.priceCents, stock: product.stock }, quantity });
    // Volvemos a 1 para la próxima vez.
    setQuantity(1);
  } // Cierra el bloque.

  // Marcado de la tarjeta.
  return (
    // article agrupa el contenido de un producto.
    <article className="card" aria-label={product.name}>
      {/* Imagen, o una inicial si no hay. */}
      <div className="card-image" aria-hidden="true">
        {/* Muestra el valor en pantalla. */}
        {product.imageUrl ? <img src={product.imageUrl} alt="" /> : product.name.charAt(0)}
      {/* Cierra <div>. */}
      </div>
      {/* Categoría. */}
      <p className="muted">{product.category}</p>
      {/* Nombre. */}
      <h2 className="card-title">{product.name}</h2>
      {/* Descripción. */}
      <p>{product.description}</p>
      {/* Precio y stock. */}
      <p className="price-row">
        {/* Precio. */}
        <strong>{formatCents(product.priceCents)}</strong>
        {/* Stock: inStock lo calcula la API. */}
        <span className={product.inStock ? 'muted' : 'danger'}>{product.inStock ? `${product.stock} disponibles` : 'Agotado'}</span>
      {/* Cierra <p>. */}
      </p>
      {/* Controles para añadir. */}
      <div className="card-actions">
        {/* Etiqueta accesible ligada al campo. */}
        <label>
          {/* Texto visible de la etiqueta. */}
          Cantidad
          {/* Campo numérico limitado a lo que queda. */}
          <input
            // Tipo número.
            type="number"
            // Mínimo una unidad.
            min={1}
            // Máximo lo que queda (al menos 1 para que el campo no quede inválido).
            max={Math.max(remaining, 1)}
            // Valor controlado.
            value={quantity}
            // Convertimos el texto en número.
            onChange={(event) => setQuantity(Number(event.target.value) || 1)}
            // Deshabilitado si no queda nada que añadir.
            disabled={remaining === 0}
          // Cierra la etiqueta.
          />
        {/* Cierra <label>. */}
        </label>
        {/* Botón de añadir. */}
        <button type="button" className="button" onClick={handleAdd} disabled={remaining === 0}>
          {/* Texto según el caso. */}
          {product.inStock ? (remaining === 0 ? 'Todo en el carrito' : 'Añadir') : 'Sin stock'}
        {/* Cierra <button>. */}
        </button>
      {/* Cierra <div>. */}
      </div>
    {/* Cierra <article>. */}
    </article>
  // Cierra el paréntesis.
  );
} // Cierra el bloque.
