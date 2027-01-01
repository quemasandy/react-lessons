// Rutas de la aplicación.

// Routes elige la ruta según la URL; Route declara cada una.
import { Route, Routes } from 'react-router';
// Diseño común.
import { Layout } from './components/Layout';
// Páginas.
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage'; // Importa CatalogPage.
import { OrderPage } from './pages/OrderPage'; // Importa OrderPage.
import { OrdersPage } from './pages/OrdersPage'; // Importa OrdersPage.

// Componente raíz de rutas.
export default function App() {
  // Árbol de rutas.
  return (
    // Contenedor de rutas.
    <Routes>
      {/* Todas las páginas comparten el Layout. */}
      <Route element={<Layout />}>
        {/* Catálogo en la raíz. */}
        <Route index element={<CatalogPage />} />
        {/* Carrito. */}
        <Route path="carrito" element={<CartPage />} />
        {/* Lista de pedidos. */}
        <Route path="pedidos" element={<OrdersPage />} />
        {/* Detalle de un pedido. */}
        <Route path="pedidos/:id" element={<OrderPage />} />
        {/* Cualquier otra URL. */}
        <Route path="*" element={<p>Página no encontrada.</p>} />
      {/* Cierra <Route>. */}
      </Route>
    {/* Cierra <Routes>. */}
    </Routes>
  // Cierra el paréntesis.
  );
} // Cierra el bloque.
