# 02 · Componentes, props y composición

Un componente de función describe UI mediante JSX. React lo invoca y conserva la asociación de sus hooks con una posición del árbol. Las props forman el contrato de entrada del render. Modificar el producto recibido rompería la expectativa de otros consumidores de la caché.

## La misma bolsa en dos contextos

`Cart` lleva al resumen el cupón y la navegación. `CheckoutForm` usa el mismo resumen para revisar líneas y volver al carrito. El cálculo ya llega resuelto. El contenido variable entra como `children`.

```tsx
<Summary order={quote(products, lines, coupon, shipping)} items>
  <Link to="/cart">Edit bag</Link>
</Summary>
```

El tipo del resumen se deriva de `ReturnType<typeof quote>`. Cambiar la forma de la función produce errores en consumidores inconsistentes. Valida datos externos en el límite de ejecución, porque los tipos se eliminan al compilar.

## Listas y eventos

En `Coffees` cada tarjeta lleva `key={product.id}`. Al ordenar por precio React puede emparejarla con su instancia anterior. El índice sería incorrecto si el orden cambia y existe estado por tarjeta. La clave solo tiene que ser única entre hermanos. React la consume internamente. Si el hijo necesita el id, recíbelo como dato explícito.

El enlace de la tarjeta y el corazón son hermanos. Así un clic en guardar conserva la navegación y cada control admite foco de teclado. Esta separación evita un botón dentro de un enlace y la necesidad de detener propagación artificialmente.

Prefiere props ordinarias para datos claros, callbacks para intenciones y composición para regiones configurables. Evita diseñar decenas de opciones booleanas para representar páginas enteras. Un componente muy pequeño que se usa una vez también puede aclarar una responsabilidad.

**Lectura.** [`features/catalog/CoffeeCard.tsx`](../web/src/features/catalog/CoffeeCard.tsx), [`features/wishlist/Favorite.tsx`](../web/src/features/wishlist/Favorite.tsx), [`features/cart/Summary.tsx`](../web/src/features/cart/Summary.tsx) y [paso de props](https://react.dev/learn/passing-props-to-a-component).

**Entrevista.** ¿En qué se diferencia pasar `onClick={toggle}` de `onClick={toggle()}`? La segunda expresión ejecuta durante render. **Ejercicio.** Añade una nota de empaquetado solo al resumen del checkout sin introducir una prop de página. Recorre el resultado con Tab.
