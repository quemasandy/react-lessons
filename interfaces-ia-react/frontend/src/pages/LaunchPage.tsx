import { useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { cancelRun, fetchSkills, startRun } from '../api/client'
import { RunOutput } from '../components/RunOutput'
import { SkillPicker } from '../components/SkillPicker'
import { UsageBanner } from '../components/UsageBanner'
import { useRunStream } from '../hooks/useRunStream'

// Lo que puede traer la navegación al volver a lanzar una corrida del historial.
interface RelaunchState {
  skill?: string
  input?: string
}

// Estados en los que la corrida ya terminó.
const FINISHED = ['completed', 'cancelled', 'limit', 'failed']

// Pantalla principal: elegir una skill, escribir el encargo, lanzarla y ver la respuesta.
export function LaunchPage() {
  const queryClient = useQueryClient()
  // Si se llegó desde "Volver a lanzar", el formulario empieza con esos datos.
  const relaunch = (useLocation().state ?? {}) as RelaunchState

  // TanStack Query pide el catálogo, lo cachea y avisa si falló.
  const skills = useQuery({ queryKey: ['skills'], queryFn: ({ signal }) => fetchSkills(signal) })
  const [skill, setSkill] = useState(relaunch.skill ?? '')
  const [input, setInput] = useState(relaunch.input ?? '')
  // Corrida actual: su id activa el stream en useRunStream.
  const [runId, setRunId] = useState<string | null>(null)
  const [runSkill, setRunSkill] = useState<string | null>(null)
  const [launchError, setLaunchError] = useState<string | null>(null)
  const [launching, setLaunching] = useState(false)
  const run = useRunStream(runId)

  // Si no se eligió ninguna skill, se usa la primera del catálogo.
  // Se calcula al renderizar: no hace falta un estado ni un efecto aparte.
  const selectedSkill = skill || skills.data?.[0]?.name || ''

  // Al terminar una corrida, el historial y el costo cambiaron: se vuelven a pedir.
  const finished = FINISHED.includes(run.status)
  useEffect(() => {
    if (!finished) return
    void queryClient.invalidateQueries({ queryKey: ['runs'] })
    void queryClient.invalidateQueries({ queryKey: ['usage'] })
  }, [finished, queryClient])

  const running = launching || run.status === 'connecting' || run.status === 'streaming'

  // Lanza la skill elegida con el encargo escrito.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLaunchError(null)
    setLaunching(true)
    try {
      const created = await startRun(selectedSkill, input)
      setRunSkill(created.skill)
      setRunId(created.id)
    } catch (error) {
      setLaunchError(error instanceof Error ? error.message : 'No se pudo lanzar la skill.')
      // Un 429 del tope diario cambia el aviso de costo.
      void queryClient.invalidateQueries({ queryKey: ['usage'] })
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
    <>
      <UsageBanner />

      {skills.isError && (
        <p className="error" role="alert">
          No se pudo cargar el catálogo: {skills.error.message}
        </p>
      )}

      {skills.isPending && <p className="empty">Cargando skills…</p>}

      {skills.data && (
        <form className="launch" onSubmit={handleSubmit}>
          <SkillPicker skills={skills.data} value={selectedSkill} onChange={setSkill} disabled={running} />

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
            <button type="submit" disabled={running || !selectedSkill || !input.trim()}>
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

      {finished && runId && (
        <p className="hint">
          Quedó guardada en el <Link to={`/historial/${runId}`}>historial</Link>.
        </p>
      )}
    </>
  )
}
