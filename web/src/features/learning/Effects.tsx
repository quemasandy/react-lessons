import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

function subscribe(listener: () => void) {
  window.addEventListener('online', listener)
  window.addEventListener('offline', listener)
  return () => {
    window.removeEventListener('online', listener)
    window.removeEventListener('offline', listener)
  }
}
function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine)
}
function Timer() {
  const [seconds, setSeconds] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [width, setWidth] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const online = useOnline()
  const onTick = useEffectEvent(() => setSeconds((previous) => previous + speed))
  useEffect(() => {
    // El intervalo no depende de la velocidad. El evento lee el valor actual
    // sin desmontar la suscripción por cada cambio de velocidad.
    const id = window.setInterval(onTick, 1000)
    return () => window.clearInterval(id)
  }, [])
  useLayoutEffect(() => {
    const node = panel.current!
    const observer = new ResizeObserver(() => setWidth(node.clientWidth))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={panel} className="stack">
      <h3>Infusión · {seconds} s</h3>
      <p>
        {online ? 'En línea' : 'Sin conexión'} · Panel de {width} px
      </p>
      <button onClick={() => setSpeed(speed === 1 ? 5 : 1)}>Velocidad ×{speed}</button>
    </div>
  )
}
export default function Effects() {
  const [active, setActive] = useState(true)
  return (
    <>
      {active && <Timer />}
      <button onClick={() => setActive(!active)}>{active ? 'Desmontar' : 'Montar'} reloj</button>
    </>
  )
}
