// Rol: componente raíz. Decide entre login y laboratorio, y maneja las pestañas.
// Capa: componente de React (raíz de la UI).
import { useEffect, useState } from 'react'
import { useSession } from './hooks/useSession'
import { clearSession } from './auth/session'
import { api } from './api/endpoints'
import { addLog } from './api/requestLog'
import { startServerEvents, stopServerEvents } from './api/serverEvents'
import { BranchBanner } from './components/BranchBanner'
import { LoginForm } from './components/LoginForm'
import { TokenLab } from './components/token-lab/TokenLab'
import { AdminPanel } from './components/AdminPanel'
import { RequestLog } from './components/token-lab/RequestLog'

type Tab = 'lab' | 'admin'

export default function App() {
  const { authenticated, claims } = useSession()
  const [tab, setTab] = useState<Tab>('lab')

  // 07: el canal push vive mientras haya sesión. La función de limpieza lo cierra al salir (o al desmontar).
  useEffect(() => {
    if (!authenticated) return
    startServerEvents()
    return stopServerEvents
  }, [authenticated])

  async function logoutEverywhere() {
    // 03: incrementa nuestra tokenVersion. Muere esta sesión y las de cualquier otro dispositivo.
    await api.logoutEverywhere().catch(() => undefined)
    clearSession()
    addLog({ tone: 'info', label: 'LOGOUT', note: 'tokenVersion incrementada: todas tus sesiones quedan inválidas' })
  }

  async function logout() {
    // Logout real: el servidor revoca refresh + access (05) y BORRA las cookies con Set-Cookie.
    // 06: este JavaScript no podría borrarlas: son httpOnly.
    await api.logout().catch(() => undefined)
    clearSession()
    addLog({ tone: 'info', label: 'LOGOUT', note: 'Sesión y access token revocados; el servidor borró las cookies' })
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>
          Token Lab <span className="muted">· JWT con NestJS + React</span>
        </h1>
        {authenticated && (
          <div className="whoami">
            <span>{claims?.email}</span>
            <span className={`role role-${String(claims?.role).toLowerCase()}`}>{claims?.role}</span>
            <button className="ghost small" onClick={() => void logout()}>
              salir
            </button>
            <button className="ghost small danger" onClick={() => void logoutEverywhere()} title="POST /auth/logout-all">
              salir de todos lados
            </button>
          </div>
        )}
      </header>
      <BranchBanner />

      <div className="layout">
        <main>
          {!authenticated ? (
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
