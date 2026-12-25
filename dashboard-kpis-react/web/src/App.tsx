// Página que reúne filtros, indicadores y gráficos.
import { DashboardPage } from './features/dashboard/DashboardPage'

// Componente raíz: arma el marco de la aplicación.
function App() {
  // Estructura de la página.
  return (
    // `<main>` marca el contenido principal para lectores de pantalla.
    <main className="app">
      {/* Cabecera con el nombre del tablero. */}
      <header className="app__header">
        {/* Título principal. */}
        <h1>Salud de la empresa</h1>
        {/* Subtítulo que aclara para quién es y que los datos son inventados. */}
        <p>Tablero del CEO y el comité ejecutivo de Cóndor Software, una empresa SaaS ficticia con datos simulados.</p>
      {/* Cierre de la cabecera. */}
      </header>
      {/* La página del tablero carga los datos y dibuja todo lo demás. */}
      <DashboardPage />
    {/* Cierre del contenido principal. */}
    </main>
  // Cierre del JSX.
  )
// Cierre de App.
}

// Exportación por defecto para que main.tsx la importe.
export default App
