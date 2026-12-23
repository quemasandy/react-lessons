// Rol: muestra qué puede y qué NO puede hacer un script inyectado (XSS) con cookies httpOnly, y cómo se frena CSRF.
// Capa: componente de React. Los botones hacen exactamente lo que haría un atacante dentro de la página.
import { useState } from 'react'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/client'

type Result = { title: string; tone: 'ok' | 'fail'; text: string }

export function XssLab() {
  const [result, setResult] = useState<Result | null>(null)

  function steal() {
    // Esto es TODO lo que un script inyectado puede leer. En las ramas 00–05, aquí estaban los dos tokens.
    const cookies = document.cookie || '(vacío)'
    const stored = localStorage.getItem('jwt-lab.session') ?? '(vacío)'
    setResult({
      title: '1. Lo que el script puede robar',
      tone: 'ok',
      text: `document.cookie →\n${cookies}\n\nlocalStorage['jwt-lab.session'] →\n${stored}\n\nNi access_token ni refresh_token: son httpOnly. csrf_token no sirve para autenticarse.`,
    })
  }

  async function ride() {
    try {
      const me = await api.xssUsesSession()
      setResult({
        title: '2. Usar la sesión desde el script',
        tone: 'fail',
        text: `200: el servidor respondió como ${me.fromToken.email}. El script no se llevó el token, pero mientras esté en la página puede ACTUAR como tú (el navegador adjunta las cookies). httpOnly evita el robo, no el XSS.`,
      })
    } catch (err) {
      setResult({ title: '2. Usar la sesión desde el script', tone: 'ok', text: String(err) })
    }
  }

  async function csrf() {
    try {
      await api.csrfAttempt()
      setResult({ title: '3. Request sin header CSRF', tone: 'fail', text: '¡200! La protección CSRF no funcionó.' })
    } catch (err) {
      const code = err instanceof ApiError ? `${err.status} ${err.code}` : String(err)
      setResult({
        title: '3. Request sin header CSRF',
        tone: 'ok',
        text: `${code}. Llegaron las cookies, pero no el header X-CSRF-Token: así se ve una request forjada desde otro sitio, que no puede leer csrf_token. (Con SameSite=Strict, desde un sitio realmente ajeno ni siquiera llegarían las cookies: ver la lección.)`,
      })
    }
  }

  return (
    <section className="card">
      <h2>Laboratorio XSS / CSRF</h2>
      <p className="hint">Cada botón hace lo que haría un atacante. Mira también el log (etiqueta ATACANTE).</p>
      <div className="buttons">
        <button className="ghost" onClick={steal}>
          1. Leer lo que un script inyectado puede robar
        </button>
        <button className="danger" onClick={() => void ride()}>
          2. Usar la sesión desde el script
        </button>
        <button className="danger" onClick={() => void csrf()}>
          3. POST sin header CSRF
        </button>
      </div>
      {result && (
        <div className={`probe-result ${result.tone}`}>
          <h3>{result.title}</h3>
          <pre className="json">{result.text}</pre>
        </div>
      )}
    </section>
  )
}
