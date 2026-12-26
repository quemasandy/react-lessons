import { type FormEvent, useEffect, useState } from 'react'
import { cancelRun, fetchSkills, startRun } from './api/client'
import type { SkillSummary } from './api/types'
import { RunOutput } from './components/RunOutput'
import { SkillPicker } from './components/SkillPicker'
import { useRunStream } from './hooks/useRunStream'
import './App.css'

export default function App() {
  // Catálogo de skills y su estado de carga.
  const [skills, setSkills] = useState<SkillSummary[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  // Lo que el usuario eligió y escribió.
  const [skill, setSkill] = useState('')
  const [input, setInput] = useState('')
  // Corrida actual: su id activa el stream en useRunStream.
  const [runId, setRunId] = useState<string | null>(null)
  const [runSkill, setRunSkill] = useState<string | null>(null)
  const [launchError, setLaunchError] = useState<string | null>(null)
  const [launching, setLaunching] = useState(false)
  const run = useRunStream(runId)

  // Carga el catálogo una vez al abrir la página.
  useEffect(() => {
    const controller = new AbortController()
    fetchSkills(controller.signal)
      .then((list) => {
        setSkills(list)
        // Deja elegida la primera skill para que se pueda lanzar de inmediato.
        setSkill((current) => current || list[0]?.name || '')
      })
      .catch((error: unknown) => {
        // Al desmontar se cancela la petición: eso no es un error que mostrar.
        if (controller.signal.aborted) return
        setLoadError(error instanceof Error ? error.message : 'No se pudo cargar el catálogo.')
      })
    return () => controller.abort()
  }, [])

  const running = launching || run.status === 'connecting' || run.status === 'streaming'

  // Lanza la skill elegida con el encargo escrito.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLaunchError(null)
    setLaunching(true)
    try {
      const created = await startRun(skill, input)
      setRunSkill(created.skill)
      setRunId(created.id)
    } catch (error) {
      setLaunchError(error instanceof Error ? error.message : 'No se pudo lanzar la skill.')
    } finally {
      setLaunching(false)
    }
  }

  // Pide al backend que detenga la corrida; el evento done llega por el stream.
  async function handleCancel() {
    if (!runId) return
    try {
      await cancelRun(runId)
    } catch (error) {
      setLaunchError(error instanceof Error ? error.message : 'No se pudo detener la corrida.')
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Panel de pstack</h1>
        <p className="subtitle">Lanza una skill y mira la respuesta en vivo.</p>
      </header>

      {loadError && (
        <p className="error" role="alert">
          No se pudo cargar el catálogo: {loadError}
        </p>
      )}

      {!loadError && skills.length === 0 && <p className="empty">Cargando skills…</p>}

      {skills.length > 0 && (
        <form className="launch" onSubmit={handleSubmit}>
          <SkillPicker skills={skills} value={skill} onChange={setSkill} disabled={running} />

          <div className="field">
            <label htmlFor="input">Tu encargo</label>
            <textarea
              id="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Por ejemplo: quiero que el checkout no cobre dos veces si el usuario hace doble clic"
              rows={5}
              maxLength={8000}
              disabled={running}
            />
          </div>

          <div className="actions">
            <button type="submit" disabled={running || !skill || !input.trim()}>
              {launching ? 'Lanzando…' : 'Lanzar'}
            </button>
            {running && runId && (
              <button type="button" className="secondary" onClick={handleCancel}>
                Detener
              </button>
            )}
          </div>

          <p className="hint">
            Esta versión envía las instrucciones de la skill y tu encargo al modelo. Todavía no ejecuta pstack con
            herramientas, archivos ni subagentes.
          </p>

          {launchError && (
            <p className="error" role="alert">
              {launchError}
            </p>
          )}
        </form>
      )}

      <RunOutput run={run} skill={runSkill} />
    </main>
  )
}
