import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api, productsQuery } from '@/lib/api'
import type { Product } from '../product/model'

function Manual() {
  // Versión de contraste. Al remonte habrá que pedirlo todo de nuevo.
  // La limpieza evita que una respuesta de la instancia vieja gane la carrera.
  const [result, setResult] = useState('Cargando…')
  useEffect(() => {
    const controller = new AbortController()
    api<Product[]>('products', 'GET', undefined, controller.signal)
      .then((data) => setResult(String(data.length) + ' cafés'))
      .catch((error: Error) => {
        if (!controller.signal.aborted) setResult(error.message)
      })
    return () => controller.abort()
  }, [])
  return <p>fetch · {result}</p>
}
function Cached() {
  const query = useQuery(productsQuery)
  return (
    <p>
      Query ·{' '}
      {query.error?.message ?? (query.data ? String(query.data.length) + ' cafés' : 'Cargando…')}{' '}
      {query.isFetching && '↻'}
    </p>
  )
}
export default function Network() {
  const [run, setRun] = useState(0)
  return (
    <>
      <Manual key={'manual-' + run} />
      <Cached key={'cache-' + run} />
      <button onClick={() => setRun(run + 1)}>Volver a montar ambos</button>
    </>
  )
}
