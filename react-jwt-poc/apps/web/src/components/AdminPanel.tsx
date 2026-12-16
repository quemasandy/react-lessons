// Rol: panel de admin: lista usuarios y permite cambiar su rol en la DB.
// Capa: componente de React.
import { useEffect, useState } from 'react'
import { api, type PublicUser, type Role } from '../api/endpoints'
import { ApiError } from '../api/client'
import { SessionsTable } from './SessionsTable'

const ROLES: Role[] = ['ADMIN', 'OPERATOR']

export function AdminPanel() {
  const [users, setUsers] = useState<PublicUser[]>([])
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Cambiar reloadKey vuelve a disparar el efecto: es la forma de "recargar" la lista.
  const [reloadKey, setReloadKey] = useState(0)
  const reload = () => setReloadKey((k) => k + 1)

  useEffect(() => {
    // Si el componente se desmonta antes de que llegue la respuesta, la ignoramos.
    let cancelled = false
    api
      .listUsers()
      .then((list) => {
        if (cancelled) return
        setUsers(list)
        setError(null)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof ApiError ? `${err.status} ${err.code ?? ''}: ${err.message}` : String(err))
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  async function changeRole(user: PublicUser, role: Role) {
    try {
      await api.changeRole(user.id, role)
      setNotice(
        `${user.email} ahora es ${role} en la DB. Su access token vigente no cambia, pero el próximo refresh (≤ 1 min) traerá el rol nuevo.`,
      )
      reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err))
    }
  }

  return (
    <div className="stack">
      <section className="card">
        <h2>Usuarios</h2>
        <p className="hint">Estos endpoints exigen rol ADMIN… según el token que envíes.</p>
        {error && <p className="error">{error}</p>}
        {notice && <p className="notice">{notice}</p>}
        <table className="users">
          <thead>
            <tr>
              <th>id</th>
              <th>email</th>
              <th>rol (DB)</th>
              <th>cambiar rol</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>
                  <span className={`role role-${u.role.toLowerCase()}`}>{u.role}</span>
                </td>
                <td className="buttons">
                  {ROLES.filter((r) => r !== u.role).map((r) => (
                    <button key={r} className="small" onClick={() => void changeRole(u, r)}>
                      → {r}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="ghost small" onClick={reload}>
          recargar
        </button>
      </section>
      <SessionsTable />
    </div>
  )
}
