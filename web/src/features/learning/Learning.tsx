import {
  subscribeNetwork,
  getDelay,
  setDelay,
  isFailurePending,
  scheduleFailure,
} from '@/mocks/network'
import { useSyncExternalStore } from 'react'
import { Link, getRouteApi } from '@tanstack/react-router'
import { Beaker, Code2 } from 'lucide-react'
import Snapshot from './Snapshot'
import Reducer from './Reducer'
import Owners from './Owners'
import Network from './Network'
import Concurrent from './Concurrent'
import Actions from './Actions'
import Boundary from './Boundary'
import Effects from './Effects'

const sources = import.meta.glob<string>(['./*.tsx', '!./Learning.tsx', '!./*.test.tsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
})
const lessons = [
  {
    Demo: Snapshot,
    id: 'Snapshot',
    title: 'Estado y renderizado',
    text: 'Compara tres reemplazos con tres funciones. React agrupa actualizaciones del evento. Cada render calcula JSX con una instantánea, la reconciliación compara identidades y el commit aplica cambios al DOM. Una key distinta reinicia el subárbol.',
    task: 'Sincroniza la copia del total y añade bolsas. ¿Qué importe queda obsoleto?',
  },
  {
    Demo: Reducer,
    id: 'Reducer',
    title: 'useState y useReducer',
    text: 'Añade el mismo origen a ambas listas. Un setter basta para un dato aislado. Un reducer agrupa reglas de transición y permite probar acciones fuera de React. Ambos conservan la inmutabilidad.',
    task: 'Agrega una acción para quitar un origen sin mutar el array.',
  },
  {
    Demo: Owners,
    id: 'Owners',
    title: '¿Dónde vive el estado?',
    text: 'El primer campo está controlado por React. El segundo pertenece al DOM hasta enviar el formulario. Recarga y compara memoria local con URL. Context propaga el tema. Zustand permite suscribirse solo al conteo de favoritos.',
    task: 'Prueba Atrás y Recargar. Observa también la cabecera. Los dos últimos botones cambian preferencias reales de la demo.',
  },
  {
    Demo: Effects,
    id: 'Effects',
    title: 'Efectos y suscripciones',
    text: 'El reloj se conecta a un intervalo. useEffectEvent lee la velocidad actual sin reiniciar el reloj. useRef identifica el panel, useLayoutEffect instala un observador antes de pintar y useSyncExternalStore lee una instantánea de red.',
    task: 'Cambia la velocidad y desmonta el reloj. Comprueba en Strict Mode que se limpia cada suscripción.',
  },
  {
    Demo: Network,
    id: 'Network',
    title: 'fetch y TanStack Query',
    text: 'Ambos leen el mismo inventario de MSW. Un efecto manual necesita cancelación, error y estado de carga. Query comparte resultados por clave durante 30 segundos y comunica por separado si está actualizando.',
    task: 'Abre Network en DevTools. Vuelve a montar varias veces y cuenta peticiones. Prueba el fallo de red de abajo.',
  },
  {
    Demo: Concurrent,
    id: 'Concurrent',
    title: 'Prioridad y React Compiler',
    text: 'Compara dependencias manuales de useMemo y useCallback con la optimización automática. La entrada es urgente. useDeferredValue aplaza la lista y useTransition marca el cambio de orden como interrumpible. El tiempo corresponde al subárbol completo.',
    task: 'En desarrollo graba una sesión con Profiler de React DevTools. Selecciona un lote y observa qué filas se renderizan. No deduzcas rendimiento de una sola medición.',
  },
  {
    Demo: Actions,
    id: 'Actions',
    title: 'Acciones optimistas',
    text: 'useActionState enlaza un resultado confirmado a una acción de formulario. useOptimistic proyecta el voto mientras está pendiente. El contador vuelve al valor confirmado si se rechaza.',
    task: 'Alterna éxito y fallo. ¿En qué momento cambia la base? Compara con la caché optimista del panel de pedidos.',
  },
  {
    Demo: Boundary,
    id: 'Boundary',
    title: 'Suspense, errores y portales',
    text: 'lazy descarga la ficha al abrirla por primera vez. Suspense muestra la espera. El límite de error captura un fallo de renderizado de un descendiente. El portal cambia el destino DOM conservando el árbol React. Card.Title ejemplifica componentes compuestos.',
    task: 'Importa la ficha, provoca un error intencional y recupérala. Inspecciona el aviso bajo body. La consola registra el error de demostración.',
  },
]

function Simulator() {
  const delay = useSyncExternalStore(subscribeNetwork, getDelay)
  const armed = useSyncExternalStore(subscribeNetwork, isFailurePending)
  return (
    <details className="panel simulator">
      <summary>Simular red · MSW</summary>
      <p>Afecta a la siguiente petición de la tienda o del laboratorio, incluida la precarga.</p>
      <label>
        Latencia · {delay} ms
        <input
          type="range"
          min="0"
          max="3000"
          step="10"
          value={delay}
          onChange={(e) => {
            setDelay(e.target.valueAsNumber)
          }}
        />
      </label>
      <button
        className="text-link"
        onClick={() => {
          scheduleFailure(!armed)
        }}
      >
        {armed ? 'Desactivar fallo programado' : 'Hacer fallar la próxima petición'}
      </button>
    </details>
  )
}
const route = getRouteApi('/learning')
export default function Learning() {
  const { lesson } = route.useSearch()
  const active = lessons.find((item) => item.id === lesson) ?? lessons[0]
  const { Demo, id } = active
  const source =
    sources[`./${id}.tsx`] +
    (id === 'Boundary' ? '\n// OriginNote.tsx\n' + sources['./OriginNote.tsx'] : '')
  return (
    <section lang="es" className="wrap page lab">
      <div className="eyebrow">
        <Beaker size={17} /> Latitude Zero · React 19
      </div>
      <h1>React Learning Lab</h1>
      <div className="lab-grid">
        <aside>
          <nav aria-label="Lecciones">
            {lessons.map((item, i) => (
              <Link
                key={item.id}
                to="/learning"
                search={{ lesson: item.id }}
                resetScroll={false}
                data-current={item === active}
              >
                {String(i + 1).padStart(2, '0')} · {item.title}
              </Link>
            ))}
          </nav>
          <Simulator />
        </aside>
        <article className="lesson stack" key={id}>
          <h2>{active.title}</h2>
          <p>{active.text}</p>
          <div className="panel experiment stack">
            <Demo />
          </div>
          <p>
            <b>Reto. </b>
            {active.task}
          </p>
          <details open className="code">
            <summary>
              <Code2 size={18} /> Código fuente · {id}.tsx
            </summary>
            <pre tabIndex={0}>
              <code>{source}</code>
            </pre>
          </details>
        </article>
      </div>
    </section>
  )
}
