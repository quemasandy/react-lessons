// Rol: componente raíz. Decide entre login y laboratorio, y maneja las pestañas.
// Capa: componente de React (raíz de la UI).
import { useState } from 'react'
import { useSession } from './hooks/useSession'
import { clearSession } from './auth/session'
import { api } from './api/endpoints'
import { addLog } from './api/requestLog'
import { BranchBanner } from './components/BranchBanner'
import { LoginForm } from './components/LoginForm'
import { TokenLab } from './components/token-lab/TokenLab'
import { AdminPanel } from './components/AdminPanel'
import { RequestLog } from './components/token-lab/RequestLog'

type Tab = 'lab' | 'admin'

export default function App() {
  const { accessToken, refreshToken, decoded } = useSession()
  const [tab, setTab] = useState<Tab>('lab')

  async function logoutEverywhere() {
    // 03: incrementa nuestra tokenVersion. Muere esta sesión y las de cualquier otro dispositivo.
    await api.logoutEverywhere().catch(() => undefined)
    clearSession()
    addLog({ tone: 'info', label: 'LOGOUT', note: 'tokenVersion incrementada: todas tus sesiones quedan inválidas' })
  }

  async function logout() {
    // Logout real: revocamos el refresh token en el servidor ANTES de borrar los tokens locales.
    // 05: y también el access token (denylist por jti): ya no sobrevive hasta su exp.
    if (refreshToken) await api.logout(refreshToken, accessToken ?? undefined).catch(() => undefined)
    clearSession()
    addLog({ tone: 'info', label: 'LOGOUT', note: 'Refresh token revocado, access token en la denylist y tokens borrados del navegador' })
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
