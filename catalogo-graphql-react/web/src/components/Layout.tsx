// Estructura común: cabecera con navegación y el contenido de cada página.

// NavLink marca el enlace activo; Outlet pinta la ruta hija.
import { NavLink, Outlet } from 'react-router';
// Carrito para mostrar el contador.
import { useCart } from '../cart/useCart';
import { cartCount } from '../cart/cart-reducer'; // Importa cartCount.

// Componente de diseño.
export function Layout() {
  // Leemos el carrito.
  const { cart } = useCart();
  // Unidades totales.
  const count = cartCount(cart);
  // Marcado de la página.
  return (
    // Contenedor general.
    <div className="app">
      {/* Cabecera. */}
      <header className="header">
        {/* Marca. */}
        <NavLink to="/" className="brand">
          {/* Texto visible. */}
          Tostadora Andina
        {/* Cierra <NavLink>. */}
        </NavLink>
        {/* Navegación principal. */}
        <nav className="nav" aria-label="Principal">
          {/* Catálogo; `end` evita que quede activo en otras rutas. */}
          <NavLink to="/" end>
            {/* Texto visible. */}
            Catálogo
          {/* Cierra <NavLink>. */}
          </NavLink>
          {/* Pedidos. */}
          <NavLink to="/pedidos">Pedidos</NavLink>
          {/* Carrito con contador accesible. */}
          <NavLink to="/carrito" aria-label={`Carrito, ${count} unidades`}>
            {/* Texto «Carrito» y el número de unidades. */}
            Carrito <span className="badge">{count}</span>
          {/* Cierra <NavLink>. */}
          </NavLink>
        {/* Cierra <nav>. */}
        </nav>
      {/* Cierra <header>. */}
      </header>
      {/* Contenido de la ruta actual. */}
      <main className="main">
        {/* Aquí se pinta la ruta hija. */}
        <Outlet />
      {/* Cierra <main>. */}
      </main>
    {/* Cierra <div>. */}
    </div>
  // Cierra el paréntesis.
  );
} // Cierra el bloque.
