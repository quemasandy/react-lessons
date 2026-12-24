// Estructura común: cabecera con navegación y el contenido de cada página.

// NavLink marca el enlace activo; Outlet pinta la ruta hija.
import { NavLink, Outlet } from 'react-router';
// Carrito para mostrar el contador.
import { useCart } from '../cart/useCart';
import { cartCount } from '../cart/cart-reducer';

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
          Tostadora Andina
        </NavLink>
        {/* Navegación principal. */}
        <nav className="nav" aria-label="Principal">
          {/* Catálogo; `end` evita que quede activo en otras rutas. */}
          <NavLink to="/" end>
            Catálogo
          </NavLink>
          {/* Pedidos. */}
          <NavLink to="/pedidos">Pedidos</NavLink>
          {/* Carrito con contador accesible. */}
          <NavLink to="/carrito" aria-label={`Carrito, ${count} unidades`}>
            Carrito <span className="badge">{count}</span>
          </NavLink>
        </nav>
      </header>
      {/* Contenido de la ruta actual. */}
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
