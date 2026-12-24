// Página de pedidos.
import { OrdersPage } from './features/orders/OrdersPage'

// Componente raíz: arma el marco de la aplicación.
function App() {
  // Estructura de la página.
  return (
    // `<main>` marca el contenido principal.
    <main className="app">
      {/* Cabecera con el título del panel. */}
      <header className="app__header">
        {/* Título principal. */}
        <h1>Panel de operaciones</h1>
        {/* Subtítulo que explica la pantalla. */}
        <p>Pedidos del día</p>
      {/* Cierre de la cabecera. */}
      </header>
      {/* La página de pedidos se encarga de cargar y mostrar los datos. */}
      <OrdersPage />
    {/* Cierre del contenido principal. */}
    </main>
  // Cierre del JSX.
  )
// Cierre de App.
}

// Exportación por defecto para que main.tsx la importe.
export default App
