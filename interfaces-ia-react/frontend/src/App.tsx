import { NavLink, Route, Routes } from 'react-router'
import { AuditPage } from './pages/AuditPage'
import { HistoryPage } from './pages/HistoryPage'
import { LaunchPage } from './pages/LaunchPage'
import { RunDetailPage } from './pages/RunDetailPage'
import { UsagePage } from './pages/UsagePage'
import './App.css'

// Estructura común: título, menú y la página de la ruta actual.
// El router y la caché de datos se montan en main.tsx (y en las pruebas).
export default function App() {
  return (
    <main className="app">
      <header className="app-header">
        <h1>Panel de pstack</h1>
        <nav aria-label="Secciones">
          {/* NavLink marca con la clase "active" la sección en la que estás. */}
          <NavLink to="/" end>
            Lanzar
          </NavLink>
          <NavLink to="/historial">Historial</NavLink>
          <NavLink to="/bitacora">Bitácora</NavLink>
          <NavLink to="/costo">Costo</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<LaunchPage />} />
        <Route path="/historial" element={<HistoryPage />} />
        <Route path="/historial/:id" element={<RunDetailPage />} />
        <Route path="/bitacora" element={<AuditPage />} />
        <Route path="/costo" element={<UsagePage />} />
        <Route path="*" element={<p className="empty">Esta página no existe.</p>} />
      </Routes>
    </main>
  )
}
