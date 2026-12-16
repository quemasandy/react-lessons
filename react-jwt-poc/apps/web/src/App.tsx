// Rol: componente raíz. Decide entre login y laboratorio, y maneja las pestañas.
// Capa: componente de React (raíz de la UI).
import { useState } from 'react'
import { useSession } from './hooks/useSession'
import { clearSession } from './auth/session'
import { addLog } from './api/requestLog'
import { BranchBanner } from './components/BranchBanner'
import { LoginForm } from './components/LoginForm'
import { TokenLab } from './components/token-lab/TokenLab'
import { AdminPanel } from './components/AdminPanel'
import { RequestLog } from './components/token-lab/RequestLog'

type Tab = 'lab' | 'admin'

export default function App() {
  const { accessToken, decoded } = useSession()
  const [tab, setTab] = useState<Tab>('lab')

  function logout() {
    // 00-base: "cerrar sesión" solo borra el token del navegador. Si alguien lo copió, sigue valiendo 24h.
    clearSession()
    addLog({ tone: 'info', label: 'LOGOUT', note: 'Token borrado del navegador (el servidor no se entera)' })
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>
          Token Lab <span className="muted">· JWT con NestJS + React</span>
        </h1>
        {accessToken && (
          <div className="whoami">
            <span>{decoded?.payload.email}</span>
            <span className={`role role-${String(decoded?.payload.role).toLowerCase()}`}>{decoded?.payload.role}</span>
            <button className="ghost small" onClick={logout}>
              salir
            </button>
          </div>
        )}
      </header>
      <BranchBanner />

      <div className="layout">
        <main>
          {!accessToken ? (
            <LoginForm />
          ) : (
            <>
              <nav className="tabs">
                <button className={tab === 'lab' ? 'active' : ''} onClick={() => setTab('lab')}>
                  Token Lab
                </button>
                <button className={tab === 'admin' ? 'active' : ''} onClick={() => setTab('admin')}>
                  Admin
                </button>
              </nav>
              {tab === 'lab' ? <TokenLab /> : <AdminPanel />}
            </>
          )}
        </main>
        <aside>
          <RequestLog />
        </aside>
      </div>
    </div>
  )
}
