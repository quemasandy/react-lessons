// Rol: formulario de login con atajos para los 2 usuarios del seed.
// Capa: componente de React. Llama a la API; el servidor deja los tokens en cookies y aquí solo guardamos metadatos.
import { useState, type FormEvent } from 'react'
import { api } from '../api/endpoints'
import { ApiError } from '../api/client'
import { addLog } from '../api/requestLog'
import { startSession } from '../auth/session'

const SEED_USERS = [
  { label: 'admin', email: 'admin@lab.dev', password: 'admin123' },
  { label: 'operador', email: 'operador@lab.dev', password: 'operador123' },
]

export function LoginForm() {
  const [email, setEmail] = useState(SEED_USERS[0].email)
  const [password, setPassword] = useState(SEED_USERS[0].password)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function doLogin(e: string, p: string) {
    setLoading(true)
    setError(null)
    try {
      const res = await api.login(e, p)
      startSession(res)
      addLog({
        tone: 'info',
        label: 'LOGIN',
        note: `${e}: cookies httpOnly recibidas. Access hasta ${new Date(res.accessExpiresAt).toLocaleTimeString()}, refresh hasta ${new Date(res.refreshExpiresAt).toLocaleString()}`,
      })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado')
    } finally {
      setLoading(false)
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    void doLogin(email, password)
  }

  return (
    <section className="card login">
      <h2>Iniciar sesión</h2>
      <form onSubmit={onSubmit}>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
        </label>
        <label>
          Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      <div className="quick-login">
        <span>Atajos:</span>
        {SEED_USERS.map((u) => (
          <button key={u.email} className="ghost" disabled={loading} onClick={() => void doLogin(u.email, u.password)}>
            entrar como {u.label}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
    </section>
  )
}
